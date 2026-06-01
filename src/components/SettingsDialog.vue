<template>
  <el-dialog
    :model-value="modelValue"
    class="settings-dialog"
    width="680px"
    destroy-on-close
    align-center
    @update:model-value="emit('update:modelValue', $event)"
  >
    <template #header>
      <div class="settings-dialog-header">
        <span class="settings-dialog-title">{{ t("settingsTitle") }}</span>
        <a
          class="settings-api-link"
          :href="apiPortalUrl"
          target="_blank"
          rel="noopener noreferrer"
        >
          {{ t("getApi") }}
        </a>
      </div>
    </template>

    <div class="settings-grid">
      <div class="field-label">{{ t("baseUrl") }}</div>
      <el-input
        v-model.trim="config.baseUrl"
        :disabled="baseUrlLocked"
        placeholder="https://runapi.net/v1"
      />
      <div v-if="baseUrlLocked" class="field-note">
        {{ t("baseUrlLockedHint") }}
      </div>

      <div class="field-label">{{ t("apiKey") }}</div>
      <el-input v-model.trim="config.apiKey" type="password" show-password placeholder="sk-..." />

      <div class="field-label">{{ t("defaultModel") }}</div>
      <el-select v-model="config.model" class="full-width" :placeholder="t('defaultModel')">
        <el-option
          v-for="modelId in availableModels"
          :key="modelId"
          :label="modelId"
          :value="modelId"
        />
      </el-select>

      <div class="field-label">{{ t("systemPrompt") }}</div>
      <el-input
        v-model="config.systemPrompt"
        type="textarea"
        :rows="4"
        resize="none"
        :placeholder="t('systemPromptPlaceholder')"
      />

      <div class="settings-divider"></div>

      <div class="field-label">{{ t("storageMode") }}</div>
      <el-segmented v-model="config.storageMode" class="full-width" :options="storageModeOptions" />
      <div class="field-note">{{ t("storageHint") }}</div>

      <template v-if="isS3Mode">
        <div class="field-label">{{ t("s3Endpoint") }}</div>
        <el-input
          v-model.trim="config.s3.endpoint"
          placeholder="https://s3.us-east-1.amazonaws.com"
        />

        <div class="field-label">{{ t("s3Region") }}</div>
        <el-input v-model.trim="config.s3.region" placeholder="us-east-1" />

        <div class="field-label">{{ t("s3Bucket") }}</div>
        <el-input v-model.trim="config.s3.bucket" placeholder="my-bucket" />

        <div class="field-label">{{ t("s3ObjectKey") }}</div>
        <el-input v-model.trim="config.s3.objectKey" placeholder="runapi-chat/sessions.json" />

        <div class="field-label">{{ t("s3AccessKeyId") }}</div>
        <el-input v-model.trim="config.s3.accessKeyId" placeholder="AKIA..." />

        <div class="field-label">{{ t("s3SecretAccessKey") }}</div>
        <el-input
          v-model.trim="config.s3.secretAccessKey"
          type="password"
          show-password
          placeholder="Secret Access Key"
        />

        <div class="field-label">{{ t("s3SessionToken") }}</div>
        <el-input
          v-model.trim="config.s3.sessionToken"
          type="password"
          show-password
          :placeholder="t('s3SessionTokenPlaceholder')"
        />

        <div class="field-label">{{ t("s3ForcePathStyle") }}</div>
        <el-switch v-model="config.s3.forcePathStyle" />
        <div class="field-note field-note-help">
          <span>{{ t("s3ConfigHint") }}</span>
          <el-tooltip placement="top-start" :width="420">
            <template #content>
              <div class="settings-tooltip">
                <div class="settings-tooltip-title">{{ t("s3CorsTooltipTitle") }}</div>
                <div class="settings-tooltip-text">{{ t("s3CorsTooltipText") }}</div>
                <pre class="settings-tooltip-code">{{ s3CorsPolicyExample }}</pre>
              </div>
            </template>
            <button type="button" class="tiny-help-chip" :aria-label="t('s3CorsTooltipTitle')">?</button>
          </el-tooltip>
        </div>

        <div class="settings-storage-actions">
          <el-button :disabled="!isS3Ready" :loading="s3LoadingRemote" @click="emit('pull-s3')">
            {{ t("s3PullNow") }}
          </el-button>
          <el-button type="primary" :disabled="!isS3Ready" :loading="s3Syncing" @click="emit('sync-s3')">
            {{ t("s3SyncNow") }}
          </el-button>
        </div>
        <div v-if="s3StatusMessage" class="field-note" :class="`is-${s3StatusTone}`">
          {{ s3StatusMessage }}
        </div>
      </template>

      <el-alert :title="t('settingsHint')" type="warning" :closable="false" show-icon />
    </div>

    <template #footer>
      <div class="dialog-actions">
        <el-button :loading="loadingModels" @click="emit('fetch-models')">{{ t("syncModels") }}</el-button>
        <el-button type="primary" @click="emit('save')">{{ t("save") }}</el-button>
      </div>
    </template>
  </el-dialog>
</template>

<script setup>
const props = defineProps({
  modelValue: { type: Boolean, default: false },
  config: { type: Object, required: true },
  baseUrlLocked: { type: Boolean, default: false },
  availableModels: { type: Array, default: () => [] },
  storageModeOptions: { type: Array, default: () => [] },
  isS3Mode: { type: Boolean, default: false },
  isS3Ready: { type: Boolean, default: false },
  s3LoadingRemote: { type: Boolean, default: false },
  s3Syncing: { type: Boolean, default: false },
  s3StatusMessage: { type: String, default: "" },
  s3StatusTone: { type: String, default: "info" },
  s3CorsPolicyExample: { type: String, default: "" },
  apiPortalUrl: { type: String, default: "" },
  loadingModels: { type: Boolean, default: false },
  translate: { type: Function, required: true }
});

const emit = defineEmits(["update:modelValue", "pull-s3", "sync-s3", "fetch-models", "save"]);

function t(key) {
  return props.translate(key);
}
</script>
