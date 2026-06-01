<template>
  <Teleport to="body">
    <div v-if="modelValue" class="admin-panel-mask" @click.self="close">
      <section class="admin-panel" aria-label="admin panel">
        <header class="admin-panel-header">
          <div>
            <p>管理后台</p>
            <h2>平台配置</h2>
          </div>
          <button class="admin-icon-button" type="button" @click="close">×</button>
        </header>

        <nav class="admin-tabs" aria-label="admin tabs">
          <button :class="{ active: tab === 'settings' }" type="button" @click="tab = 'settings'">接口</button>
          <button :class="{ active: tab === 'codes' }" type="button" @click="tab = 'codes'">兑换码</button>
          <button :class="{ active: tab === 'users' }" type="button" @click="tab = 'users'">用户</button>
          <button :class="{ active: tab === 'tasks' }" type="button" @click="tab = 'tasks'">任务</button>
        </nav>

        <div v-if="loading" class="admin-panel-loading">加载中...</div>

        <div v-else class="admin-panel-body">
          <section v-show="tab === 'settings'" class="admin-section">
            <div class="admin-grid two">
              <label class="admin-field">
                <span>上游 Base URL</span>
                <input v-model.trim="settingsForm.upstreamBaseUrl" placeholder="https://example.com/v1" />
              </label>
              <label class="admin-field">
                <span>上游 API Key</span>
                <input v-model.trim="settingsForm.upstreamApiKey" placeholder="留空则不修改" type="password" />
                <small v-if="settingsForm.hasUpstreamApiKey">已保存密钥</small>
              </label>
            </div>

            <div class="admin-card">
              <div class="admin-card-head">
                <div>
                  <strong>可用图片模型</strong>
                  <span>后台控制用户侧可见模型，后续计费也会挂在这里。</span>
                </div>
                <button class="admin-light-button" type="button" @click="addModel">添加模型</button>
              </div>

              <div class="admin-model-list">
                <div v-for="(model, index) in settingsForm.enabledModels" :key="`${model.id}-${index}`" class="admin-model-row">
                  <label>
                    <span>模型 ID</span>
                    <input v-model.trim="model.id" placeholder="gpt-image-2" />
                  </label>
                  <label>
                    <span>显示名称</span>
                    <input v-model.trim="model.name" placeholder="GPT Image 2" />
                  </label>
                  <label class="admin-check">
                    <input v-model="model.enabled" type="checkbox" />
                    <span>启用</span>
                  </label>
                  <button class="admin-text-button danger" type="button" @click="settingsForm.enabledModels.splice(index, 1)">
                    删除
                  </button>
                </div>
              </div>
            </div>

            <div class="admin-grid two">
              <label class="admin-field">
                <span>全局并发</span>
                <input v-model.number="settingsForm.concurrency.global" min="1" type="number" />
              </label>
              <label class="admin-field">
                <span>单用户并发</span>
                <input v-model.number="settingsForm.concurrency.perUser" min="1" type="number" />
              </label>
            </div>

            <div class="admin-card">
              <div class="admin-card-head">
                <div>
                  <strong>图片计费</strong>
                  <span>按生成张数扣余额。关闭时只记录余额，不扣费。</span>
                </div>
                <label class="admin-check">
                  <input v-model="settingsForm.pricing.enabled" type="checkbox" />
                  <span>开启</span>
                </label>
              </div>
              <div class="admin-grid three">
                <label class="admin-field">
                  <span>1K 单张（元）</span>
                  <input v-model.number="priceYuan['1k']" min="0" step="0.01" type="number" />
                </label>
                <label class="admin-field">
                  <span>2K 单张（元）</span>
                  <input v-model.number="priceYuan['2k']" min="0" step="0.01" type="number" />
                </label>
                <label class="admin-field">
                  <span>4K 单张（元）</span>
                  <input v-model.number="priceYuan['4k']" min="0" step="0.01" type="number" />
                </label>
              </div>
            </div>

            <div class="admin-actions">
              <button class="admin-primary-button" :disabled="savingSettings" type="button" @click="saveSettings">
                {{ savingSettings ? "保存中..." : "保存配置" }}
              </button>
            </div>
          </section>

          <section v-show="tab === 'codes'" class="admin-section">
            <div class="admin-card">
              <div class="admin-card-head">
                <div>
                  <strong>生成兑换码</strong>
                  <span>生成后只会完整显示一次，请当场复制到你的售卖渠道。</span>
                </div>
              </div>
              <div class="admin-grid three">
                <label class="admin-field">
                  <span>金额（元）</span>
                  <input v-model.number="codeForm.amountYuan" min="1" step="0.01" type="number" />
                </label>
                <label class="admin-field">
                  <span>数量</span>
                  <input v-model.number="codeForm.count" max="100" min="1" type="number" />
                </label>
                <label class="admin-field">
                  <span>备注</span>
                  <input v-model.trim="codeForm.note" placeholder="例如：淘宝批次 001" />
                </label>
              </div>
              <div class="admin-inline-actions">
                <button class="admin-primary-button" :disabled="creatingCodes" type="button" @click="createCodes">
                  {{ creatingCodes ? "生成中..." : "生成兑换码" }}
                </button>
                <button v-if="generatedCodes.length" class="admin-light-button" type="button" @click="copyGeneratedCodes">
                  复制本批
                </button>
              </div>
              <div v-if="generatedBatchId" class="admin-batch-line">批次：{{ generatedBatchId }}</div>
              <textarea v-if="generatedCodes.length" class="admin-code-output" readonly :value="generatedCodes.join('\n')"></textarea>
            </div>

            <div class="admin-card">
              <div class="admin-card-head">
                <div>
                  <strong>兑换码管理</strong>
                  <span>总数 {{ codeStats.total }}，可用 {{ codeStats.active }}，已用 {{ codeStats.used }}，禁用 {{ codeStats.disabled }}</span>
                </div>
                <div class="admin-inline-actions">
                  <button class="admin-light-button" type="button" @click="loadCodes">刷新</button>
                  <button
                    class="admin-light-button"
                    :disabled="!selectedCodeIds.length"
                    type="button"
                    @click="bulkDisableSelectedCodes"
                  >
                    禁用选中
                  </button>
                </div>
              </div>
              <div class="admin-grid four">
                <label class="admin-field">
                  <span>状态</span>
                  <select v-model="codeFilters.status" @change="loadCodes">
                    <option value="">全部</option>
                    <option value="active">active</option>
                    <option value="used">used</option>
                    <option value="disabled">disabled</option>
                  </select>
                </label>
                <label class="admin-field">
                  <span>关键词</span>
                  <input v-model.trim="codeFilters.q" placeholder="备注/批次/使用人" @keydown.enter="loadCodes" />
                </label>
                <label class="admin-field">
                  <span>批次</span>
                  <input v-model.trim="codeFilters.batchId" placeholder="batch_..." @keydown.enter="loadCodes" />
                </label>
                <label class="admin-field">
                  <span>数量</span>
                  <input v-model.number="codeFilters.limit" max="1000" min="20" type="number" @change="loadCodes" />
                </label>
              </div>
            </div>

            <div class="admin-table-wrap">
              <table class="admin-table codes">
                <thead>
                  <tr>
                    <th><input :checked="allVisibleActiveCodesSelected" type="checkbox" @change="toggleAllVisibleCodes" /></th>
                    <th>兑换码</th>
                    <th>批次</th>
                    <th>金额</th>
                    <th>状态</th>
                    <th>使用人</th>
                    <th>备注</th>
                    <th>创建时间</th>
                    <th>使用时间</th>
                    <th></th>
                  </tr>
                </thead>
                <tbody>
                  <tr v-for="code in codes" :key="code.id">
                    <td>
                      <input
                        :checked="selectedCodeIds.includes(code.id)"
                        :disabled="code.status !== 'active'"
                        type="checkbox"
                        @change="toggleCodeSelection(code)"
                      />
                    </td>
                    <td>{{ code.codePreview }}</td>
                    <td class="admin-mono">{{ code.batchId || "-" }}</td>
                    <td>{{ formatMoney(code.amountCents) }}</td>
                    <td><span class="admin-status" :class="code.status">{{ code.status }}</span></td>
                    <td>
                      <strong>{{ code.usedByName || code.usedByEmail || "-" }}</strong>
                      <small v-if="code.usedByEmail">{{ code.usedByEmail }}</small>
                    </td>
                    <td>{{ code.note || "-" }}</td>
                    <td>{{ formatDate(code.createdAt) }}</td>
                    <td>{{ formatDate(code.usedAt) }}</td>
                    <td>
                      <button
                        v-if="code.status === 'active'"
                        class="admin-text-button danger"
                        type="button"
                        @click="disableCode(code)"
                      >
                        禁用
                      </button>
                    </td>
                  </tr>
                  <tr v-if="!codes.length">
                    <td colspan="10">还没有兑换码</td>
                  </tr>
                </tbody>
              </table>
            </div>
          </section>

          <section v-show="tab === 'users'" class="admin-section">
            <div class="admin-card">
              <div class="admin-card-head">
                <div>
                  <strong>创建用户</strong>
                  <span>可直接给用户开账号并设置初始余额。</span>
                </div>
              </div>
              <div class="admin-grid three">
                <label class="admin-field">
                  <span>邮箱</span>
                  <input v-model.trim="newUserForm.email" placeholder="user@example.com" type="email" />
                </label>
                <label class="admin-field">
                  <span>密码</span>
                  <input v-model="newUserForm.password" placeholder="至少 8 位" type="password" />
                </label>
                <label class="admin-field">
                  <span>初始余额（元）</span>
                  <input v-model.number="newUserForm.balanceYuan" min="0" step="0.01" type="number" />
                </label>
              </div>
              <div class="admin-grid two">
                <label class="admin-field">
                  <span>昵称</span>
                  <input v-model.trim="newUserForm.name" placeholder="可选" />
                </label>
                <label class="admin-field">
                  <span>角色</span>
                  <select v-model="newUserForm.role">
                    <option value="user">普通用户</option>
                    <option value="admin">管理员</option>
                  </select>
                </label>
              </div>
              <button class="admin-primary-button" :disabled="creatingUser" type="button" @click="createUser">
                {{ creatingUser ? "创建中..." : "创建用户" }}
              </button>
            </div>

            <div class="admin-table-wrap">
              <table class="admin-table users">
                <thead>
                  <tr>
                    <th>用户</th>
                    <th>角色</th>
                    <th>状态</th>
                    <th>余额</th>
                    <th>注册时间</th>
                    <th>加减余额</th>
                    <th></th>
                  </tr>
                </thead>
                <tbody>
                  <tr v-for="user in users" :key="user.id">
                    <td>
                      <strong>{{ user.name || user.email }}</strong>
                      <small>{{ user.email }}</small>
                    </td>
                    <td>{{ user.role }}</td>
                    <td><span class="admin-status" :class="user.disabled ? 'disabled' : 'active'">{{ user.disabled ? "disabled" : "active" }}</span></td>
                    <td>{{ formatMoney(user.balanceCents) }}</td>
                    <td>{{ formatDate(user.createdAt) }}</td>
                    <td>
                      <div class="admin-adjust">
                        <input v-model.number="userAdjustments[user.id]" placeholder="元，负数扣减" type="number" />
                        <button class="admin-light-button" type="button" @click="adjustUserBalance(user)">确定</button>
                      </div>
                    </td>
                    <td>
                      <button
                        class="admin-text-button"
                        :class="{ danger: !user.disabled }"
                        type="button"
                        @click="setUserDisabled(user, !user.disabled)"
                      >
                        {{ user.disabled ? "启用" : "禁用" }}
                      </button>
                    </td>
                  </tr>
                  <tr v-if="!users.length">
                    <td colspan="7">还没有用户</td>
                  </tr>
                </tbody>
              </table>
            </div>
          </section>

          <section v-show="tab === 'tasks'" class="admin-section">
            <div class="admin-card">
              <div class="admin-card-head">
                <div>
                  <strong>图片任务记录</strong>
                  <span>记录提交、扣费、上游 taskid、状态和失败原因，不保存图片原始内容。</span>
                </div>
                <button class="admin-light-button" :disabled="loadingTasks" type="button" @click="loadTasks">
                  {{ loadingTasks ? "刷新中..." : "刷新" }}
                </button>
              </div>
              <div class="admin-grid three">
                <label class="admin-field">
                  <span>状态筛选</span>
                  <select v-model="taskFilters.status" @change="loadTasks">
                    <option value="">全部</option>
                    <option value="queued">queued</option>
                    <option value="running">running</option>
                    <option value="success">success</option>
                    <option value="error">error</option>
                  </select>
                </label>
                <label class="admin-field">
                  <span>用户</span>
                  <select v-model="taskFilters.userId" @change="loadTasks">
                    <option value="">全部用户</option>
                    <option v-for="user in users" :key="user.id" :value="user.id">
                      {{ user.email }}
                    </option>
                  </select>
                </label>
                <label class="admin-field">
                  <span>数量</span>
                  <input v-model.number="taskFilters.limit" min="20" max="500" type="number" @change="loadTasks" />
                </label>
              </div>
            </div>

            <div class="admin-table-wrap">
              <table class="admin-table tasks">
                <thead>
                  <tr>
                    <th>时间</th>
                    <th>用户</th>
                    <th>模型</th>
                    <th>参数</th>
                    <th>扣费</th>
                    <th>状态</th>
                    <th>Task ID</th>
                    <th>提示词</th>
                    <th>错误</th>
                  </tr>
                </thead>
                <tbody>
                  <tr v-for="task in tasks" :key="task.id">
                    <td>{{ formatDate(task.createdAt) }}</td>
                    <td>
                      <strong>{{ task.userName || task.userEmail || "-" }}</strong>
                      <small>{{ task.userEmail || task.userId }}</small>
                    </td>
                    <td>{{ task.model || "-" }}</td>
                    <td>{{ task.n }} 张 · {{ task.resolution?.toUpperCase?.() || task.size || "-" }}</td>
                    <td>{{ formatMoney(task.amountCents) }}</td>
                    <td><span class="admin-status" :class="task.status">{{ task.status }}</span></td>
                    <td class="admin-mono">{{ task.upstreamTaskId || task.id }}</td>
                    <td class="admin-task-prompt">{{ task.promptPreview || "-" }}</td>
                    <td class="admin-task-error">{{ task.error || "-" }}</td>
                  </tr>
                  <tr v-if="!tasks.length">
                    <td colspan="9">还没有图片任务</td>
                  </tr>
                </tbody>
              </table>
            </div>
          </section>
        </div>
      </section>
    </div>
  </Teleport>
</template>

<script setup>
import { computed, reactive, ref, watch } from "vue";
import { ElMessage } from "element-plus";

const props = defineProps({
  modelValue: {
    type: Boolean,
    default: false
  }
});

const emit = defineEmits(["update:modelValue", "user-updated"]);

const tab = ref("settings");
const loading = ref(false);
const savingSettings = ref(false);
const creatingCodes = ref(false);
const loadingTasks = ref(false);
const creatingUser = ref(false);
const users = ref([]);
const codes = ref([]);
const tasks = ref([]);
const generatedCodes = ref([]);
const generatedBatchId = ref("");
const selectedCodeIds = ref([]);
const userAdjustments = reactive({});
const taskFilters = reactive({
  status: "",
  userId: "",
  limit: 120
});
const codeFilters = reactive({
  status: "",
  q: "",
  batchId: "",
  limit: 200
});
const codeStats = reactive({
  total: 0,
  active: 0,
  used: 0,
  disabled: 0
});

const settingsForm = reactive({
  upstreamBaseUrl: "",
  upstreamApiKey: "",
  hasUpstreamApiKey: false,
  enabledModels: [],
  concurrency: {
    global: 2,
    perUser: 1
  },
  pricing: {
    enabled: false,
    perImageCents: {
      "1k": 0,
      "2k": 0,
      "4k": 0
    }
  }
});

const priceYuan = reactive({
  "1k": 0,
  "2k": 0,
  "4k": 0
});

const codeForm = reactive({
  amountYuan: 10,
  count: 1,
  note: ""
});

const newUserForm = reactive({
  email: "",
  password: "",
  name: "",
  role: "user",
  balanceYuan: 0
});

const allVisibleActiveCodesSelected = computed(() => {
  const activeIds = codes.value.filter((code) => code.status === "active").map((code) => code.id);
  return activeIds.length > 0 && activeIds.every((id) => selectedCodeIds.value.includes(id));
});

watch(
  () => props.modelValue,
  (open) => {
    if (open) loadAll();
  }
);

function close() {
  emit("update:modelValue", false);
}

async function apiJson(path, options = {}) {
  const response = await fetch(path, {
    credentials: "same-origin",
    headers: {
      "Content-Type": "application/json",
      ...(options.headers || {})
    },
    ...options
  });
  const payload = await response.json().catch(() => ({}));
  if (!response.ok) throw new Error(payload?.error?.message || `HTTP ${response.status}`);
  return payload;
}

function applySettings(settings) {
  settingsForm.upstreamBaseUrl = settings?.upstreamBaseUrl || "";
  settingsForm.upstreamApiKey = "";
  settingsForm.hasUpstreamApiKey = !!settings?.hasUpstreamApiKey;
  settingsForm.enabledModels = Array.isArray(settings?.enabledModels)
    ? settings.enabledModels.map((model) => ({ ...model }))
    : [];
  settingsForm.concurrency = {
    global: Number(settings?.concurrency?.global || 2),
    perUser: Number(settings?.concurrency?.perUser || 1)
  };
  settingsForm.pricing = {
    enabled: !!settings?.pricing?.enabled,
    perImageCents: {
      "1k": Number(settings?.pricing?.perImageCents?.["1k"] || 0),
      "2k": Number(settings?.pricing?.perImageCents?.["2k"] || 0),
      "4k": Number(settings?.pricing?.perImageCents?.["4k"] || 0)
    }
  };
  priceYuan["1k"] = settingsForm.pricing.perImageCents["1k"] / 100;
  priceYuan["2k"] = settingsForm.pricing.perImageCents["2k"] / 100;
  priceYuan["4k"] = settingsForm.pricing.perImageCents["4k"] / 100;
}

async function loadAll() {
  loading.value = true;
  try {
    const [settingsPayload, usersPayload, codesPayload, tasksPayload] = await Promise.all([
      apiJson("/api/admin/settings", { method: "GET" }),
      apiJson("/api/admin/users", { method: "GET" }),
      apiJson("/api/admin/redeem-codes", { method: "GET" }),
      apiJson("/api/admin/image-tasks", { method: "GET" })
    ]);
    applySettings(settingsPayload.settings);
    users.value = usersPayload.users || [];
    codes.value = codesPayload.codes || [];
    Object.assign(codeStats, {
      total: Number(codesPayload.stats?.total || 0),
      active: Number(codesPayload.stats?.active || 0),
      used: Number(codesPayload.stats?.used || 0),
      disabled: Number(codesPayload.stats?.disabled || 0)
    });
    tasks.value = tasksPayload.tasks || [];
  } catch (error) {
    ElMessage.error(error.message || "后台加载失败");
  } finally {
    loading.value = false;
  }
}

async function loadTasks() {
  loadingTasks.value = true;
  try {
    const params = new URLSearchParams();
    if (taskFilters.status) params.set("status", taskFilters.status);
    if (taskFilters.userId) params.set("userId", taskFilters.userId);
    params.set("limit", String(taskFilters.limit || 120));
    const payload = await apiJson(`/api/admin/image-tasks?${params.toString()}`, { method: "GET" });
    tasks.value = payload.tasks || [];
  } catch (error) {
    ElMessage.error(error.message || "任务加载失败");
  } finally {
    loadingTasks.value = false;
  }
}

async function loadUsers() {
  const payload = await apiJson("/api/admin/users", { method: "GET" });
  users.value = payload.users || [];
}

async function createUser() {
  if (creatingUser.value) return;
  creatingUser.value = true;
  try {
    const payload = await apiJson("/api/admin/users", {
      method: "POST",
      body: JSON.stringify({
        email: newUserForm.email,
        password: newUserForm.password,
        name: newUserForm.name,
        role: newUserForm.role,
        balanceCents: yuanToCents(newUserForm.balanceYuan)
      })
    });
    users.value = [payload.user, ...users.value];
    newUserForm.email = "";
    newUserForm.password = "";
    newUserForm.name = "";
    newUserForm.role = "user";
    newUserForm.balanceYuan = 0;
    ElMessage.success("用户已创建");
  } catch (error) {
    ElMessage.error(error.message || "创建用户失败");
  } finally {
    creatingUser.value = false;
  }
}

async function setUserDisabled(user, disabled) {
  try {
    const payload = await apiJson(`/api/admin/users/${encodeURIComponent(user.id)}/status`, {
      method: "POST",
      body: JSON.stringify({ disabled })
    });
    const index = users.value.findIndex((item) => item.id === user.id);
    if (index >= 0) users.value[index] = { ...users.value[index], ...payload.user, disabled };
    ElMessage.success(disabled ? "用户已禁用" : "用户已启用");
  } catch (error) {
    ElMessage.error(error.message || "操作失败");
    await loadUsers().catch(() => {});
  }
}

function addModel() {
  settingsForm.enabledModels.push({ id: "", name: "", enabled: true });
}

async function saveSettings() {
  savingSettings.value = true;
  try {
    settingsForm.pricing.perImageCents = {
      "1k": yuanToCents(priceYuan["1k"]),
      "2k": yuanToCents(priceYuan["2k"]),
      "4k": yuanToCents(priceYuan["4k"])
    };
    const payload = await apiJson("/api/admin/settings", {
      method: "PUT",
      body: JSON.stringify(settingsForm)
    });
    applySettings(payload.settings);
    ElMessage.success("配置已保存");
  } catch (error) {
    ElMessage.error(error.message || "保存失败");
  } finally {
    savingSettings.value = false;
  }
}

function yuanToCents(value) {
  return Math.round(Number(value || 0) * 100);
}

function formatMoney(cents = 0) {
  return `¥${(Number(cents || 0) / 100).toFixed(2)}`;
}

function formatDate(value) {
  if (!value) return "-";
  return new Date(value).toLocaleString("zh-CN", { hour12: false });
}

async function createCodes() {
  const amountCents = yuanToCents(codeForm.amountYuan);
  if (amountCents <= 0) {
    ElMessage.error("金额要大于 0");
    return;
  }
  creatingCodes.value = true;
  try {
    const payload = await apiJson("/api/admin/redeem-codes", {
      method: "POST",
      body: JSON.stringify({
        amountCents,
        count: codeForm.count,
        note: codeForm.note
      })
    });
    generatedCodes.value = (payload.codes || []).map((item) => item.code);
    generatedBatchId.value = payload.batchId || "";
    codeFilters.batchId = generatedBatchId.value;
    await loadCodes();
    ElMessage.success("兑换码已生成");
  } catch (error) {
    ElMessage.error(error.message || "生成失败");
  } finally {
    creatingCodes.value = false;
  }
}

async function loadCodes() {
  const params = new URLSearchParams();
  if (codeFilters.status) params.set("status", codeFilters.status);
  if (codeFilters.q) params.set("q", codeFilters.q);
  if (codeFilters.batchId) params.set("batchId", codeFilters.batchId);
  params.set("limit", String(codeFilters.limit || 200));
  const payload = await apiJson(`/api/admin/redeem-codes?${params.toString()}`, { method: "GET" });
  codes.value = payload.codes || [];
  selectedCodeIds.value = selectedCodeIds.value.filter((id) =>
    codes.value.some((code) => code.id === id && code.status === "active")
  );
  Object.assign(codeStats, {
    total: Number(payload.stats?.total || 0),
    active: Number(payload.stats?.active || 0),
    used: Number(payload.stats?.used || 0),
    disabled: Number(payload.stats?.disabled || 0)
  });
}

async function disableCode(code) {
  try {
    await apiJson(`/api/admin/redeem-codes/${encodeURIComponent(code.id)}/disable`, {
      method: "POST",
      body: "{}"
    });
    await loadCodes();
    ElMessage.success("已禁用");
  } catch (error) {
    ElMessage.error(error.message || "禁用失败");
  }
}

async function copyGeneratedCodes() {
  try {
    await navigator.clipboard.writeText(generatedCodes.value.join("\n"));
    ElMessage.success("已复制本批兑换码");
  } catch {
    ElMessage.error("复制失败");
  }
}

function toggleCodeSelection(code) {
  if (code.status !== "active") return;
  if (selectedCodeIds.value.includes(code.id)) {
    selectedCodeIds.value = selectedCodeIds.value.filter((id) => id !== code.id);
  } else {
    selectedCodeIds.value = [...selectedCodeIds.value, code.id];
  }
}

function toggleAllVisibleCodes(event) {
  const activeIds = codes.value.filter((code) => code.status === "active").map((code) => code.id);
  if (event.target.checked) {
    selectedCodeIds.value = Array.from(new Set([...selectedCodeIds.value, ...activeIds]));
  } else {
    selectedCodeIds.value = selectedCodeIds.value.filter((id) => !activeIds.includes(id));
  }
}

async function bulkDisableSelectedCodes() {
  if (!selectedCodeIds.value.length) return;
  try {
    const payload = await apiJson("/api/admin/redeem-codes/bulk-disable", {
      method: "POST",
      body: JSON.stringify({ ids: selectedCodeIds.value })
    });
    selectedCodeIds.value = [];
    await loadCodes();
    ElMessage.success(`已禁用 ${payload.disabledCount || 0} 个兑换码`);
  } catch (error) {
    ElMessage.error(error.message || "批量禁用失败");
  }
}

async function adjustUserBalance(user) {
  const amountCents = yuanToCents(userAdjustments[user.id]);
  if (!amountCents) {
    ElMessage.error("请输入加减金额");
    return;
  }
  try {
    const payload = await apiJson(`/api/admin/users/${encodeURIComponent(user.id)}/balance`, {
      method: "POST",
      body: JSON.stringify({
        amountCents,
        remark: "管理员调整"
      })
    });
    const index = users.value.findIndex((item) => item.id === user.id);
    if (index >= 0) users.value[index] = { ...users.value[index], ...payload.user };
    userAdjustments[user.id] = "";
    emit("user-updated", payload.user);
    ElMessage.success("余额已更新");
  } catch (error) {
    ElMessage.error(error.message || "调整失败");
  }
}
</script>

<style scoped>
.admin-panel-mask {
  position: fixed;
  inset: 0;
  z-index: 80;
  display: flex;
  justify-content: flex-end;
  background: rgba(15, 23, 42, 0.32);
  backdrop-filter: blur(10px);
}

.admin-panel {
  width: min(920px, 100vw);
  height: 100%;
  background: #f8fafc;
  border-left: 1px solid #e2e8f0;
  box-shadow: -24px 0 70px rgba(15, 23, 42, 0.16);
  overflow: hidden;
  display: flex;
  flex-direction: column;
}

.admin-panel-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 26px 30px 18px;
  border-bottom: 1px solid #e5e7eb;
  background: #ffffff;
}

.admin-panel-header p {
  margin: 0 0 6px;
  color: #64748b;
  font-size: 13px;
}

.admin-panel-header h2 {
  margin: 0;
  color: #0f172a;
  font-size: 24px;
}

.admin-icon-button {
  width: 38px;
  height: 38px;
  border: 1px solid #e2e8f0;
  border-radius: 10px;
  background: #fff;
  color: #334155;
  font-size: 24px;
  line-height: 1;
  cursor: pointer;
}

.admin-tabs {
  display: flex;
  gap: 8px;
  padding: 14px 30px;
  background: #fff;
  border-bottom: 1px solid #e5e7eb;
}

.admin-tabs button {
  height: 34px;
  padding: 0 16px;
  border: 1px solid #e2e8f0;
  border-radius: 9px;
  background: #fff;
  color: #475569;
  font-weight: 700;
  cursor: pointer;
}

.admin-tabs button.active {
  border-color: #111827;
  background: #111827;
  color: #fff;
}

.admin-panel-loading,
.admin-panel-body {
  flex: 1;
  overflow: auto;
}

.admin-panel-loading {
  display: grid;
  place-items: center;
  color: #64748b;
}

.admin-panel-body {
  padding: 24px 30px 34px;
}

.admin-section {
  display: grid;
  gap: 18px;
}

.admin-grid {
  display: grid;
  gap: 14px;
}

.admin-grid.two {
  grid-template-columns: repeat(2, minmax(0, 1fr));
}

.admin-grid.three {
  grid-template-columns: repeat(3, minmax(0, 1fr));
}

.admin-grid.four {
  grid-template-columns: repeat(4, minmax(0, 1fr));
}

.admin-field,
.admin-model-row label {
  display: grid;
  gap: 7px;
  color: #475569;
  font-size: 12px;
  font-weight: 700;
}

.admin-field input,
.admin-field select,
.admin-model-row input,
.admin-adjust input {
  width: 100%;
  height: 38px;
  border: 1px solid #dbe3ef;
  border-radius: 9px;
  background: #fff;
  padding: 0 12px;
  color: #0f172a;
  outline: none;
}

.admin-field select {
  appearance: none;
  background-image: linear-gradient(45deg, transparent 50%, #64748b 50%),
    linear-gradient(135deg, #64748b 50%, transparent 50%);
  background-position: calc(100% - 16px) 16px, calc(100% - 11px) 16px;
  background-size: 5px 5px, 5px 5px;
  background-repeat: no-repeat;
}

.admin-field small {
  color: #64748b;
}

.admin-card {
  background: #fff;
  border: 1px solid #e2e8f0;
  border-radius: 12px;
  padding: 18px;
}

.admin-card-head {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 12px;
  margin-bottom: 16px;
}

.admin-card-head div {
  display: grid;
  gap: 4px;
}

.admin-card-head strong {
  color: #0f172a;
  font-size: 15px;
}

.admin-card-head span {
  color: #64748b;
  font-size: 12px;
}

.admin-model-list {
  display: grid;
  gap: 10px;
}

.admin-model-row {
  display: grid;
  grid-template-columns: 1fr 1fr 86px 54px;
  gap: 10px;
  align-items: end;
}

.admin-check {
  display: inline-flex !important;
  grid-auto-flow: column;
  align-items: center;
  justify-content: center;
  height: 38px;
  gap: 8px;
  border: 1px solid #dbe3ef;
  border-radius: 9px;
  background: #f8fafc;
}

.admin-check input {
  width: 16px;
  height: 16px;
}

.admin-actions {
  display: flex;
  justify-content: flex-end;
}

.admin-inline-actions {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 10px;
}

.admin-batch-line {
  margin-top: 12px;
  color: #64748b;
  font-family: "SFMono-Regular", Consolas, monospace;
  font-size: 12px;
  font-weight: 800;
}

.admin-primary-button,
.admin-light-button,
.admin-text-button {
  height: 38px;
  border-radius: 9px;
  border: 0;
  padding: 0 14px;
  font-weight: 800;
  cursor: pointer;
}

.admin-primary-button {
  background: #111827;
  color: #fff;
}

.admin-primary-button:disabled {
  opacity: 0.55;
  cursor: not-allowed;
}

.admin-light-button {
  border: 1px solid #dbe3ef;
  background: #fff;
  color: #0f172a;
}

.admin-text-button {
  background: transparent;
  color: #2563eb;
  padding: 0;
}

.admin-text-button.danger {
  color: #ef4444;
}

.admin-code-output {
  width: 100%;
  min-height: 120px;
  margin-top: 14px;
  border: 1px solid #dbe3ef;
  border-radius: 10px;
  background: #0f172a;
  color: #bbf7d0;
  padding: 12px;
  resize: vertical;
  font-family: "SFMono-Regular", Consolas, monospace;
  font-size: 13px;
  line-height: 1.7;
}

.admin-table-wrap {
  overflow: auto;
  border: 1px solid #e2e8f0;
  border-radius: 12px;
  background: #fff;
}

.admin-table {
  width: 100%;
  border-collapse: collapse;
  min-width: 720px;
}

.admin-table.tasks {
  min-width: 1180px;
}

.admin-table.codes {
  min-width: 1120px;
}

.admin-table th,
.admin-table td {
  padding: 12px 14px;
  border-bottom: 1px solid #eef2f7;
  text-align: left;
  font-size: 13px;
  color: #334155;
}

.admin-table th {
  color: #64748b;
  font-size: 12px;
  font-weight: 800;
  background: #f8fafc;
}

.admin-table td strong,
.admin-table td small {
  display: block;
}

.admin-table td small {
  margin-top: 4px;
  color: #64748b;
}

.admin-status {
  display: inline-flex;
  align-items: center;
  min-height: 24px;
  padding: 0 9px;
  border-radius: 999px;
  background: #e2e8f0;
  color: #475569;
  font-size: 12px;
  font-weight: 800;
}

.admin-status.active {
  background: #dcfce7;
  color: #166534;
}

.admin-status.success {
  background: #dcfce7;
  color: #166534;
}

.admin-status.queued,
.admin-status.running,
.admin-status.pending,
.admin-status.submitted {
  background: #fef3c7;
  color: #92400e;
}

.admin-status.used {
  background: #dbeafe;
  color: #1d4ed8;
}

.admin-status.disabled,
.admin-status.error,
.admin-status.failed {
  background: #fee2e2;
  color: #b91c1c;
}

.admin-mono {
  max-width: 180px;
  overflow: hidden;
  text-overflow: ellipsis;
  font-family: "SFMono-Regular", Consolas, monospace;
  white-space: nowrap;
}

.admin-task-prompt,
.admin-task-error {
  max-width: 220px;
  white-space: normal;
  line-height: 1.45;
}

.admin-adjust {
  display: grid;
  grid-template-columns: minmax(100px, 1fr) 64px;
  gap: 8px;
}

@media (max-width: 760px) {
  .admin-panel-mask {
    align-items: stretch;
  }

  .admin-panel {
    width: 100vw;
  }

  .admin-panel-header,
  .admin-tabs,
  .admin-panel-body {
    padding-left: 18px;
    padding-right: 18px;
  }

  .admin-grid.two,
  .admin-grid.three,
  .admin-grid.four,
  .admin-model-row {
    grid-template-columns: 1fr;
  }
}
</style>
