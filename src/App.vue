<template>
  <div v-if="!authChecked" class="platform-loading">
    <div class="platform-loading-mark">{{ brandIconText }}</div>
    <div>正在进入工作台</div>
  </div>

  <div v-else-if="isHomeRoute" class="home-shell">
    <header class="home-nav" :class="{ 'is-authenticated': authUser }">
      <a class="home-brand" href="/" @click.prevent="authUser ? goWorkspace() : navigateTo('/')">
        <span class="platform-brandmark">n</span>
        <strong>nuai</strong>
      </a>
      <nav>
        <template v-if="!authUser">
          <a href="#home">首页</a>
          <a href="#features">能力</a>
          <a href="#scenarios">场景</a>
        </template>
        <template v-else>
          <a href="/workspace" :class="{ active: currentPath === '/workspace' }" @click.prevent="goWorkspace">控制台</a>
          <a href="/account" :class="{ active: currentPath === '/account' }" @click.prevent="navigateTo('/account')">个人设置</a>
        </template>
      </nav>
      <div v-if="!authUser" class="home-nav-actions">
        <button type="button" @click="goAuth('login')">登录</button>
        <button type="button" @click="goAuth('register')">开始使用</button>
      </div>
    </header>

    <main class="home-main">
      <section id="home" class="home-hero">
        <div class="home-scene" aria-hidden="true">
          <div class="home-stars home-stars-a"></div>
          <div class="home-stars home-stars-b"></div>
          <div class="home-particles home-particles-near"></div>
          <div class="home-particles home-particles-mid"></div>
          <div class="home-particles home-particles-far"></div>
          <div class="home-particle-field home-particle-field-a"></div>
          <div class="home-particle-field home-particle-field-b"></div>
          <div class="home-comets">
            <i></i>
            <i></i>
            <i></i>
            <i></i>
          </div>
          <div class="home-energy-grid"></div>
          <div class="home-orbit home-orbit-one"></div>
          <div class="home-orbit home-orbit-two"></div>
          <div class="home-planet">
            <span></span>
          </div>
          <div class="home-signal home-signal-one"></div>
          <div class="home-signal home-signal-two"></div>
          <div class="home-floating-panel home-floating-panel-left">
            <strong>灵感草稿</strong>
            <span>一句话开始创作</span>
          </div>
          <div class="home-floating-panel home-floating-panel-right">
            <strong>作品库</strong>
            <span>图片和提示词一起保存</span>
          </div>
        </div>

        <div class="home-hero-copy">
          <span class="home-kicker"><i></i> AI Image Studio</span>
          <h1>AI图片生产中枢</h1>
          <p>nuai 帮你把灵感、提示词、生成结果和项目素材整理在一起。无论是头像、海报、商品图还是社媒配图，都能从一句想法开始，逐步打磨成能直接使用的作品。</p>
          <div class="home-hero-actions">
            <button v-if="!authUser" type="button" @click="goAuth('register')">开始创作</button>
            <button v-else type="button" @click="goWorkspace">进入工作台</button>
            <button v-if="!authUser" type="button" @click="goAuth('login')">登录</button>
            <button v-else type="button" @click="navigateTo('/account')">个人设置</button>
          </div>
          <div class="home-trust-row" aria-label="platform highlights">
            <span>中文提示词友好</span>
            <span>风格连续</span>
            <span>作品可整理</span>
          </div>
        </div>
      </section>

      <section id="features" class="home-product-section home-feature-section">
        <div class="home-feature-layout">
          <div class="home-feature-copy">
            <span class="home-section-label">Features</span>
            <h2>创作过程，收在一个项目里</h2>
            <p>写提示词、生成候选、保存版本和继续延展，不需要在多个工具之间来回找素材。</p>
            <div class="home-feature-steps">
              <article>
                <span>01</span>
                <strong>描述画面</strong>
                <small>用自然语言补充主体、风格、用途和比例。</small>
              </article>
              <article>
                <span>02</span>
                <strong>生成候选</strong>
                <small>围绕同一个想法快速比较构图、色彩和氛围。</small>
              </article>
              <article>
                <span>03</span>
                <strong>沉淀项目</strong>
                <small>图片、提示词和上下文一起保留，方便继续复用。</small>
              </article>
            </div>
          </div>

          <div class="home-feature-preview" aria-hidden="true">
            <div class="feature-preview-top">
              <span>NUAI WORKFLOW</span>
              <strong>LIVE PROJECT</strong>
            </div>
            <div class="feature-prompt-card">
              <span>Prompt</span>
              <p>未来感商品海报，冷色玻璃材质，柔和光晕，1:1 主视觉。</p>
            </div>
            <div class="feature-image-grid">
              <i class="feature-image-main"></i>
              <i class="feature-image-cyan"></i>
              <i class="feature-image-lime"></i>
            </div>
            <div class="feature-preview-flow">
              <span>prompt</span>
              <i></i>
              <span>generate</span>
              <i></i>
              <span>save</span>
            </div>
          </div>
        </div>
      </section>

      <section id="scenarios" class="home-product-section home-scenario-section">
        <div class="home-section-head">
          <span class="home-section-label">Scenarios</span>
          <h2>适合真实内容生产的几个常见场景</h2>
        </div>
        <div class="home-scenario-list">
          <article>
            <strong>商品图</strong>
            <span>快速尝试背景、氛围和构图，给商品找到更合适的展示方式。</span>
          </article>
          <article>
            <strong>头像与角色</strong>
            <span>保持人物气质和风格连续，适合做账号形象和角色设定。</span>
          </article>
          <article>
            <strong>海报与社媒配图</strong>
            <span>把同一主题延展成主视觉、封面和活动素材。</span>
          </article>
        </div>
      </section>

      <section class="home-final-cta">
        <span>NUAI Studio</span>
        <h2>进入工作台，从第一张图开始。</h2>
        <button v-if="!authUser" type="button" @click="goAuth('register')">开始使用</button>
        <button v-else type="button" @click="goWorkspace">进入工作台</button>
      </section>

    </main>
  </div>

  <div v-else-if="!authUser && isAuthRoute" class="platform-auth-shell">
    <section class="platform-entry">
      <div class="platform-story">
        <div class="platform-brandline">
          <span class="platform-brandmark">n</span>
          <span>nuai</span>
        </div>

        <div class="platform-headline">
          <span>AI IMAGE STUDIO</span>
          <h1>nuai</h1>
          <p>让图片生成、灵感整理和任务管理，保持在一个安静、利落的创作空间里。</p>
        </div>

        <div class="platform-showcase" aria-hidden="true">
          <div class="showcase-strip">
            <span>generate</span>
            <span>curate</span>
            <span>deliver</span>
          </div>
          <div class="showcase-board">
            <div class="showcase-art showcase-art-primary"></div>
            <div class="showcase-art showcase-art-portrait"></div>
            <div class="showcase-art showcase-art-square"></div>
            <div class="showcase-panel">
              <span></span>
              <strong>04</strong>
              <i></i>
              <i></i>
            </div>
            <div class="showcase-art showcase-art-wide"></div>
          </div>
        </div>
      </div>

      <div class="platform-auth-card">
        <div class="platform-auth-logo">
          <span>nuai</span>
          <small>studio access</small>
        </div>
        <div class="platform-auth-card-head">
          <div>
            <span>{{ authMode === "login" ? "欢迎回来" : "创建账号" }}</span>
            <small>{{ authMode === "login" ? "继续进入你的创作台" : "首个注册账号将成为管理员" }}</small>
          </div>
        </div>
        <div class="platform-auth-tabs">
          <button :class="{ active: authMode === 'login' }" type="button" @click="setAuthMode('login')">登录</button>
          <button :class="{ active: authMode === 'register' }" type="button" @click="setAuthMode('register')">注册</button>
        </div>
        <form class="platform-auth-form" @submit.prevent="submitAuthForm">
          <label v-if="authMode === 'register'">
            <span>昵称</span>
            <input v-model.trim="authForm.name" autocomplete="name" placeholder="你的名字" />
          </label>
          <label>
            <span>邮箱</span>
            <input v-model.trim="authForm.email" autocomplete="email" placeholder="you@example.com" type="email" />
          </label>
          <label>
            <span>密码</span>
            <input
              v-model="authForm.password"
              :autocomplete="authMode === 'login' ? 'current-password' : 'new-password'"
              placeholder="至少 8 位"
              type="password"
            />
          </label>
          <button class="platform-auth-submit" :disabled="authLoading" type="submit">
            {{ authLoading ? "处理中..." : authMode === "login" ? "登录" : "注册并进入" }}
          </button>
        </form>
        <div class="platform-auth-footer">
          <span>server session</span>
          <span>private workspace</span>
        </div>
      </div>
    </section>
  </div>

  <div v-else-if="authUser && currentPath === '/account'" class="app-shell account-app-shell">
    <header class="app-topbar product-topbar">
      <a class="brand" href="/workspace" @click.prevent="goWorkspace">
        <span class="brand-icon">{{ brandIconText }}</span>
        <span class="brand-text" :aria-label="brandDisplayName">
          <span class="brand-run">nuai</span>
        </span>
      </a>

      <nav class="product-menu" aria-label="产品导航">
        <button
          type="button"
          :class="{ active: currentPath === '/workspace' }"
          @click="goWorkspace"
        >
          工作台
        </button>
        <button
          type="button"
          :class="{ active: currentPath === '/account' }"
          @click="navigateTo('/account')"
        >
          个人设置
        </button>
      </nav>

      <div class="topbar-actions product-actions">
        <button type="button" class="balance-chip" @click="redeemOpen = true">
          {{ formatMoney(authUser.balanceCents) }}
        </button>
        <button type="button" class="account-chip is-active" @click="navigateTo('/account')">
          <span>{{ authUserInitial }}</span>
          <strong>{{ authUserDisplayName }}</strong>
        </button>
      </div>
    </header>

    <main class="account-main account-console">
      <section class="account-overview">
        <div>
          <span class="account-kicker">ACCOUNT</span>
          <h1>把个人和后台入口收在这里</h1>
          <p>工作台专心创作；账户中心只处理身份、余额、安全和管理员能力。页面边界清楚一点，产品就不会像拼起来的。</p>
        </div>
        <button type="button" class="account-primary-action" @click="goWorkspace">进入工作台</button>
      </section>

      <section class="account-panel account-profile-panel">
        <div class="account-panel-head">
          <div>
            <span>个人</span>
            <h2>账号信息</h2>
          </div>
          <button type="button" @click="redeemOpen = true">兑换余额</button>
        </div>
        <div class="account-detail-grid">
          <article>
            <span>昵称</span>
            <strong>{{ authUser.name || "未设置" }}</strong>
          </article>
          <article>
            <span>邮箱</span>
            <strong>{{ authUser.email }}</strong>
          </article>
          <article>
            <span>余额</span>
            <strong>{{ formatMoney(authUser.balanceCents) }}</strong>
          </article>
          <article>
            <span>角色</span>
            <strong>{{ isAdminUser ? "管理员" : "用户" }}</strong>
          </article>
        </div>
      </section>

      <section v-if="isAdminUser" class="account-panel account-admin-panel">
        <div class="account-panel-head">
          <div>
            <span>管理员</span>
            <h2>平台管理</h2>
          </div>
        </div>
        <div class="account-action-list">
          <button type="button" @click="openPlatformSettings">
            <span>平台设置</span>
            <small>接口、模型和默认生成参数</small>
          </button>
          <button type="button" @click="adminPanelOpen = true">
            <span>用户与额度</span>
            <small>用户、余额、兑换码和平台记录</small>
          </button>
        </div>
      </section>

      <section class="account-panel account-danger-panel">
        <div class="account-panel-head">
          <div>
            <span>安全</span>
            <h2>登录状态</h2>
          </div>
          <button type="button" :disabled="authLoading" @click="logout">退出登录</button>
        </div>
      </section>
    </main>
  </div>

  <div v-else-if="authUser && currentPath === '/workspace'" class="app-shell">
    <header class="app-topbar product-topbar">
      <a class="brand" href="/workspace" @click.prevent="goWorkspace">
        <span class="brand-icon">{{ brandIconText }}</span>
        <span class="brand-text" :aria-label="brandDisplayName">
          <span class="brand-run">nuai</span>
        </span>
      </a>

      <nav class="product-menu" aria-label="产品导航">
        <button
          type="button"
          :class="{ active: currentPath === '/workspace' }"
          @click="goWorkspace"
        >
          工作台
        </button>
        <button
          type="button"
          :class="{ active: currentPath === '/account' }"
          @click="navigateTo('/account')"
        >
          个人设置
        </button>
      </nav>

      <div class="topbar-actions product-actions">
        <button type="button" class="balance-chip" @click="redeemOpen = true">
          {{ formatMoney(authUser.balanceCents) }}
        </button>
        <button type="button" class="account-chip" @click="navigateTo('/account')">
          <span>{{ authUserInitial }}</span>
          <strong>{{ authUserDisplayName }}</strong>
        </button>
      </div>
    </header>

    <div
      class="mobile-sidebar-mask"
      :class="{ visible: showMobileSidebar }"
      @click="showMobileSidebar = false"
    ></div>

    <main class="workspace">
      <aside
        ref="sidebarPanel"
        class="sidebar-panel"
        :class="{ 'mobile-open': showMobileSidebar }"
      >
        <div class="sidebar-header">
          <div class="sidebar-header-main">
            <span class="sidebar-brand-mark">{{ brandIconText }}</span>
            <div>
              <div class="section-title">{{ t("sessions") }}</div>
              <div class="section-subtitle">{{ sessionsStorageHint }}</div>
            </div>
          </div>

          <div class="sidebar-tools">
            <el-button class="sidebar-close" text @click="showMobileSidebar = false">
              <svg viewBox="0 0 24 24" aria-hidden="true">
                <path
                  d="M7 7l10 10M17 7 7 17"
                  fill="none"
                  stroke="currentColor"
                  stroke-linecap="round"
                  stroke-width="2"
                />
              </svg>
            </el-button>

            <el-button type="primary" class="pill-button" @click="handleCreateSession()">
              {{ t("newSession") }}
            </el-button>
          </div>
        </div>

        <div ref="sessionListRef" class="session-list" @scroll="handleSessionListScroll">
          <div class="session-list-viewport" :style="{ height: `${virtualSessionListHeight}px` }">
            <div
              v-for="item in visibleSessions"
              :key="item.session.id"
              class="session-card session-card-virtual"
              :class="{
                active: item.session.id === currentSessionId,
                editing: editingSessionId === item.session.id
              }"
              :style="{ top: `${item.offsetTop}px` }"
              @click="handleSelectSession(item.session.id)"
            >
              <div class="session-main">
                <el-input
                  v-if="editingSessionId === item.session.id"
                  :model-value="item.session.title"
                  size="small"
                  @click.stop
                  @blur="finishRename($event, item.session.id)"
                  @keyup.enter="finishRename($event, item.session.id)"
                />
                <div v-else class="session-title" @dblclick.stop="startRename(item.session.id)">
                  {{ item.session.title }}
                </div>
                <div class="session-meta">{{ formatSessionTime(item.session.updatedAt) }}</div>
              </div>

              <div class="session-actions">
                <el-button text size="small" @click.stop="startRename(item.session.id)">
                  {{ t("rename") }}
                </el-button>
                <el-button text type="danger" size="small" @click.stop="deleteSession(item.session.id)">
                  {{ t("delete") }}
                </el-button>
              </div>
            </div>
          </div>
        </div>
      </aside>

      <section class="chat-panel">
        <div class="chat-header">
          <div class="chat-heading">
            <div class="chat-title">
              {{ currentSession?.title || t("emptySession") }}
            </div>
          </div>

          <div class="chat-toolbar">
            <el-select
              v-model="config.model"
              class="model-select"
              :placeholder="t('defaultModel')"
              @change="handleModelChange"
            >
              <el-option
                v-for="modelId in availableModels"
                :key="modelId"
                :label="modelId"
                :value="modelId"
              />
            </el-select>
            <el-button class="toolbar-button" :loading="loadingModels" @click="fetchModels">
              {{ syncModelsButtonLabel }}
            </el-button>
          </div>
        </div>

        <div ref="messageBox" class="message-area">
          <div
            v-for="message in currentMessages"
            :key="message.id"
            class="message-row"
            :class="message.role"
          >
            <div class="message-stack" :class="message.role">
              <div class="message-meta-row" :class="message.role">
                <span class="message-time">{{ formatTime(message.timestamp) }}</span>
              </div>
              <div class="message-bubble" :class="message.role">
                <template v-if="editingMessageId === message.id">
                  <div class="message-edit-panel">
                    <el-input
                      v-model="editingMessageDraft"
                      type="textarea"
                      :rows="4"
                      resize="none"
                      @keydown.ctrl.enter.prevent="saveEditedMessage(message.id)"
                    />
                    <div class="message-edit-actions">
                      <el-button size="small" @click="cancelEditMessage">{{ t("cancel") }}</el-button>
                      <el-button type="primary" size="small" @click="saveEditedMessage(message.id)">
                        {{ t("send") }}
                      </el-button>
                    </div>
                    <div v-if="editingMessageAttachments.length" class="composer-attachments message-edit-attachments">
                      <div
                        v-for="attachment in editingMessageAttachments"
                        :key="attachment.id"
                        class="composer-attachment message-edit-attachment"
                        :class="attachment.kind"
                      >
                        <img
                          v-if="attachment.kind === 'image' && attachment.dataUrl"
                          :src="attachment.dataUrl"
                          :alt="attachment.name"
                          class="composer-attachment-preview"
                        />
                        <div v-else class="composer-attachment-file-icon">
                          {{ attachment.mimeCategory || "FILE" }}
                        </div>
                        <div class="composer-attachment-meta">
                          <div class="composer-attachment-name">{{ attachment.name }}</div>
                          <div class="composer-attachment-size">{{ formatBytes(attachment.size) }}</div>
                        </div>
                        <button
                          type="button"
                          class="composer-attachment-remove message-edit-attachment-remove"
                          :aria-label="t('removeAttachment')"
                          :title="t('removeAttachment')"
                          @click="removeEditingAttachment(attachment.id)"
                        >
                          X
                        </button>
                      </div>
                    </div>
                  </div>
                </template>
                <template v-else>
                  <div v-if="message.content" class="message-content">
                    <div
                      v-if="message.pending"
                      class="message-streaming-preview"
                      v-html="getStreamingMessageHtml(message.content)"
                    ></div>
                    <template v-else>
                      <template
                        v-for="block in getParsedMessageBlocks(message.content)"
                        :key="`${message.id}-${block.type}-${block.index}`"
                      >
                        <div
                          v-if="block.type === 'markdown'"
                          class="message-markdown"
                          v-html="block.html"
                        ></div>
                        <div v-else class="message-code-block">
                          <div class="message-code-head">
                            <span class="message-code-lang">{{ block.language || "text" }}</span>
                            <button
                              type="button"
                              class="message-code-copy"
                              @click="copyText(block.content)"
                            >
                              Copy
                            </button>
                          </div>
                          <pre class="message-code-pre"><code>{{ block.content }}</code></pre>
                        </div>
                      </template>
                    </template>
                  </div>
                  <div
                    v-else-if="isPendingAssistantMessage(message)"
                    class="message-thinking"
                    role="status"
                    aria-live="polite"
                    :aria-label="getPendingStatusLabel(message)"
                  >
                    <span class="message-thinking-label">{{ getPendingStatusLabel(message) }}</span>
                    <span class="message-thinking-dots" aria-hidden="true">
                      <span></span>
                      <span></span>
                      <span></span>
                    </span>
                  </div>
                </template>

                <div v-if="editingMessageId !== message.id && message.attachments?.length" class="message-attachments">
                  <div
                    v-for="attachment in message.attachments"
                    :key="attachment.id"
                    class="attachment-card"
                    :class="attachment.kind"
                    :role="attachment.kind === 'image' ? 'button' : undefined"
                    :tabindex="attachment.kind === 'image' ? 0 : undefined"
                    @click="openAttachmentPreview(attachment)"
                    @keydown.enter.prevent="openAttachmentPreview(attachment)"
                  >
                    <img
                      v-if="attachment.kind === 'image' && attachment.dataUrl"
                      :src="attachment.dataUrl"
                      :alt="attachment.name"
                      class="attachment-preview"
                    />
                    <div v-else class="attachment-file-icon">
                      {{ attachment.mimeCategory || "FILE" }}
                    </div>
                    <div class="attachment-meta">
                      <div class="attachment-name">{{ attachment.name }}</div>
                      <div class="attachment-size">{{ formatBytes(attachment.size) }}</div>
                    </div>
                    <div
                      v-if="message.role === 'assistant' && attachment.kind === 'image' && attachment.dataUrl"
                      class="attachment-action-row"
                    >
                      <button
                        type="button"
                        class="attachment-reference-button"
                        @click.stop="useImageAsReference(attachment)"
                      >
                        {{ t("useAsImageReference") }}
                      </button>
                      <button
                        type="button"
                        class="attachment-download-button"
                        @click.stop="downloadAttachmentImage(attachment)"
                      >
                        {{ t("downloadOriginalImage") }}
                      </button>
                    </div>
                  </div>
                </div>
              </div>

              <div
                v-if="message.role === 'user' && editingMessageId !== message.id"
                class="message-inline-actions"
              >
                <button
                  type="button"
                  class="tiny-icon-button"
                  title="Copy"
                  aria-label="Copy message"
                  @click="copyMessageContent(message)"
                >
                  <svg viewBox="0 0 24 24" aria-hidden="true">
                    <path
                      d="M9 9a2 2 0 0 1 2-2h7a2 2 0 0 1 2 2v7a2 2 0 0 1-2 2h-7a2 2 0 0 1-2-2zM5 15H4a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h7a2 2 0 0 1 2 2v1"
                      fill="none"
                      stroke="currentColor"
                      stroke-linecap="round"
                      stroke-linejoin="round"
                      stroke-width="1.8"
                    />
                  </svg>
                </button>
                <button
                  type="button"
                  class="tiny-icon-button"
                  title="Edit"
                  aria-label="Edit message"
                  @click="startEditMessage(message)"
                >
                  <svg viewBox="0 0 24 24" aria-hidden="true">
                    <path
                      d="M4 20h4l10.5-10.5a2.12 2.12 0 1 0-3-3L5.5 17v3z"
                      fill="none"
                      stroke="currentColor"
                      stroke-linecap="round"
                      stroke-linejoin="round"
                      stroke-width="1.8"
                    />
                  </svg>
                </button>
              </div>

              <div
                v-if="message.role === 'assistant' && message.content"
                class="message-inline-actions"
              >
                <button
                  type="button"
                  class="tiny-icon-button"
                  title="Copy"
                  aria-label="Copy answer"
                  @click="copyMessageContent(message)"
                >
                  <svg viewBox="0 0 24 24" aria-hidden="true">
                    <path
                      d="M9 9a2 2 0 0 1 2-2h7a2 2 0 0 1 2 2v7a2 2 0 0 1-2 2h-7a2 2 0 0 1-2-2zM5 15H4a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h7a2 2 0 0 1 2 2v1"
                      fill="none"
                      stroke="currentColor"
                      stroke-linecap="round"
                      stroke-linejoin="round"
                      stroke-width="1.8"
                    />
                  </svg>
                </button>
                <button
                  type="button"
                  class="tiny-icon-button"
                  :disabled="sending"
                  title="Regenerate"
                  aria-label="Regenerate answer"
                  @click="regenerateAssistantMessage(message.id)"
                >
                  <svg viewBox="0 0 24 24" aria-hidden="true">
                    <path
                      d="M20 11a8 8 0 1 0 2 5.3M20 11V4m0 7h-7"
                      fill="none"
                      stroke="currentColor"
                      stroke-linecap="round"
                      stroke-linejoin="round"
                      stroke-width="1.8"
                    />
                  </svg>
                </button>
              </div>
            </div>
          </div>
        </div>

        <div class="composer">
          <div class="composer-shell" :class="{ 'is-image-model': isImageGenerationModel() }">
            <input
              ref="fileInput"
              class="hidden-file-input"
              type="file"
              multiple
              @change="handleFileChange"
            />

            <div v-if="pendingAttachments.length" class="composer-attachments">
              <div
                v-for="attachment in pendingAttachments"
                :key="attachment.id"
                class="composer-attachment"
                :class="attachment.kind"
              >
                <img
                  v-if="attachment.kind === 'image' && attachment.dataUrl"
                  :src="attachment.dataUrl"
                  :alt="attachment.name"
                  class="composer-attachment-preview"
                />
                <div v-else class="composer-attachment-file-icon">
                  {{ attachment.mimeCategory || "FILE" }}
                </div>
                <div class="composer-attachment-meta">
                  <div class="composer-attachment-name">{{ attachment.name }}</div>
                  <div class="composer-attachment-size">{{ formatBytes(attachment.size) }}</div>
                </div>
                <button
                  type="button"
                  class="composer-attachment-remove"
                  @click="removePendingAttachment(attachment.id)"
                >
                  X
                </button>
              </div>
            </div>
            <div v-if="isImageGenerationModel()" class="image-config-bar" aria-label="Image generation settings">
              <label class="image-config-control image-config-count">
                <span>{{ t("imageConfigCount") }}</span>
                <el-select
                  v-model="config.imageGeneration.n"
                  class="image-config-select image-config-select-count"
                  size="small"
                  placement="top"
                  popper-class="image-config-popper"
                  :teleported="true"
                >
                  <el-option v-for="count in imageCountOptions" :key="count" :label="String(count)" :value="count">
                    {{ count }}
                  </el-option>
                </el-select>
              </label>
              <label v-if="isFlexibleImageSizeModel(config.model)" class="image-config-control">
                <span>{{ t("imageConfigAspect") }}</span>
                <el-select
                  v-model="config.imageGeneration.aspect"
                  class="image-config-select"
                  size="small"
                  placement="top"
                  popper-class="image-config-popper"
                  :teleported="true"
                >
                  <el-option
                    v-for="aspect in imageAspectOptions"
                    :key="aspect"
                    :label="aspect"
                    :value="aspect"
                  >
                    {{ aspect }}
                  </el-option>
                </el-select>
              </label>
              <label v-if="isFlexibleImageSizeModel(config.model)" class="image-config-control">
                <span>{{ t("imageConfigResolution") }}</span>
                <el-select
                  v-model="config.imageGeneration.resolution"
                  class="image-config-select image-config-select-count"
                  size="small"
                  placement="top"
                  popper-class="image-config-popper"
                  :teleported="true"
                >
                  <el-option
                    v-for="resolution in imageResolutionOptions"
                    :key="resolution"
                    :label="resolution.toUpperCase()"
                    :value="resolution"
                  >
                    {{ resolution.toUpperCase() }}
                  </el-option>
                </el-select>
              </label>
              <label v-else class="image-config-control">
                <span>{{ t("imageConfigSize") }}</span>
                <el-select
                  v-model="config.imageGeneration.size"
                  class="image-config-select image-config-select-size"
                  size="small"
                  placement="top"
                  popper-class="image-config-popper"
                  :teleported="true"
                >
                  <el-option v-for="size in imageSizeOptions" :key="size" :label="size" :value="size">
                    {{ size }}
                  </el-option>
                </el-select>
              </label>
              <label class="image-config-control">
                <span>{{ t("imageConfigQuality") }}</span>
                <el-select
                  v-model="config.imageGeneration.quality"
                  class="image-config-select"
                  size="small"
                  placement="top"
                  popper-class="image-config-popper"
                  :teleported="true"
                >
                  <el-option
                    v-for="quality in imageQualityOptions"
                    :key="quality"
                    :label="t(`imageQuality_${quality}`)"
                    :value="quality"
                  >
                    {{ t(`imageQuality_${quality}`) }}
                  </el-option>
                </el-select>
              </label>
              <label class="image-config-control">
                <span>{{ t("imageConfigBackground") }}</span>
                <el-select
                  v-model="config.imageGeneration.background"
                  class="image-config-select"
                  size="small"
                  placement="top"
                  popper-class="image-config-popper"
                  :teleported="true"
                >
                  <el-option
                    v-for="background in imageBackgroundOptions"
                    :key="background"
                    :label="t(`imageBackground_${background}`)"
                    :value="background"
                  >
                    {{ t(`imageBackground_${background}`) }}
                  </el-option>
                </el-select>
              </label>
              <label class="image-config-control">
                <span>{{ t("imageConfigFormat") }}</span>
                <el-select
                  v-model="config.imageGeneration.output_format"
                  class="image-config-select"
                  size="small"
                  placement="top"
                  popper-class="image-config-popper"
                  :teleported="true"
                >
                  <el-option
                    v-for="format in imageFormatOptions"
                    :key="format"
                    :label="format.toUpperCase()"
                    :value="format"
                  >
                    {{ format.toUpperCase() }}
                  </el-option>
                </el-select>
              </label>
              <label
                class="image-config-control image-config-compression"
                :class="{ disabled: config.imageGeneration.output_format === 'png' }"
              >
                <span>{{ t("imageConfigCompression") }}</span>
                <input
                  v-model.number="config.imageGeneration.output_compression"
                  type="number"
                  min="0"
                  max="100"
                  step="5"
                  :disabled="config.imageGeneration.output_format === 'png'"
                />
              </label>
              <label class="image-config-control" :title="t('imageConfigModerationHint')">
                <span>{{ t("imageConfigModeration") }}</span>
                <el-select
                  v-model="config.imageGeneration.moderation"
                  class="image-config-select"
                  size="small"
                  placement="top"
                  popper-class="image-config-popper"
                  :teleported="true"
                >
                  <el-option
                    v-for="moderation in imageModerationOptions"
                    :key="moderation"
                    :label="t(`imageModeration_${moderation}`)"
                    :value="moderation"
                  >
                    {{ t(`imageModeration_${moderation}`) }}
                  </el-option>
                </el-select>
              </label>
            </div>
            <div class="composer-input-row">
              <el-button class="attach-button" @click="openFilePicker" :aria-label="t('attachFiles')">
                <svg viewBox="0 0 24 24" aria-hidden="true">
                  <path
                    d="M12 5v14M5 12h14"
                    fill="none"
                    stroke="currentColor"
                    stroke-linecap="round"
                    stroke-width="1.9"
                  />
                </svg>
              </el-button>

              <el-input
                v-model="draft"
                class="composer-input"
                type="textarea"
                :rows="2"
                resize="none"
                :placeholder="composerPlaceholder"
                @keydown="onInputKeydown"
                @paste="onComposerPaste"
              />

              <el-button
                type="primary"
                class="send-button"
                :class="{ 'is-stop': sending }"
                :aria-label="sending ? t('pauseReply') : t('send')"
                :title="sending ? t('pauseReply') : t('send')"
                @click="sending ? stopGenerating() : sendMessage()"
              >
                <svg v-if="!sending" viewBox="0 0 24 24" aria-hidden="true">
                  <path
                    d="M5 12h11M13 6l6 6-6 6"
                    fill="none"
                    stroke="currentColor"
                    stroke-linecap="round"
                    stroke-linejoin="round"
                    stroke-width="2"
                  />
                </svg>
                <svg v-else viewBox="0 0 24 24" aria-hidden="true">
                  <path
                    d="M9 6.5v11M15 6.5v11"
                    fill="none"
                    stroke="currentColor"
                    stroke-linecap="round"
                    stroke-width="2.6"
                  />
                </svg>
              </el-button>
            </div>
          </div>
        </div>
      </section>
    </main>

    <ImagePreviewDialog
      v-if="previewOpen"
      v-model="previewOpen"
      :attachment="previewAttachment"
      :format-bytes="formatBytes"
      :translate="t"
    />
  </div>

  <template v-if="authUser">
    <SettingsDialog
      v-if="openSettings && isAdminUser"
      v-model="openSettings"
      :config="config"
      :base-url-locked="baseUrlLocked"
      :available-models="availableModels"
      :storage-mode-options="storageModeOptions"
      :is-s3-mode="isS3Mode"
      :is-s3-ready="isS3Ready"
      :s3-loading-remote="s3LoadingRemote"
      :s3-syncing="s3Syncing"
      :s3-status-message="s3StatusMessage"
      :s3-status-tone="s3StatusTone"
      :s3-cors-policy-example="s3CorsPolicyExample"
      :api-portal-url="API_PORTAL_URL"
      :loading-models="loadingModels"
      :translate="t"
      @pull-s3="loadSessionsFromS3"
      @sync-s3="syncS3Now"
      @fetch-models="fetchModels"
      @save="saveSettings"
    />

    <AdminPanel
      v-if="adminPanelOpen && isAdminUser"
      v-model="adminPanelOpen"
      @user-updated="handleAdminUserUpdated"
    />

    <div v-if="redeemOpen" class="redeem-mask" @click.self="redeemOpen = false">
      <section class="redeem-card" aria-label="redeem balance">
        <button class="redeem-close" type="button" @click="redeemOpen = false">×</button>
        <div class="redeem-title">
          <span>兑换余额</span>
          <small>输入兑换码后会直接充值到当前账号。</small>
        </div>
        <label class="redeem-field">
          <span>兑换码</span>
          <input v-model.trim="redeemCode" autocomplete="off" placeholder="CHAT-XXXXXX-XXXXXX-XXXXXX" />
        </label>
        <button class="redeem-submit" :disabled="redeemLoading" type="button" @click="submitRedeemCode">
          {{ redeemLoading ? "兑换中..." : "确认兑换" }}
        </button>
      </section>
    </div>
  </template>
</template>

<script setup>
import { computed, defineAsyncComponent, nextTick, onBeforeUnmount, onMounted, ref, watch } from "vue";
import { ElMessage } from "element-plus";

const SettingsDialog = defineAsyncComponent(() => import("./components/SettingsDialog.vue"));
const ImagePreviewDialog = defineAsyncComponent(() => import("./components/ImagePreviewDialog.vue"));
const AdminPanel = defineAsyncComponent(() => import("./components/AdminPanel.vue"));

const DB_NAME = "runapi-chat-db";
const DB_VERSION = 1;
const STORE_NAME = "kv";
const CFG_KEY = "config";
const CHAT_KEY = "sessions";
const LOCALE_KEY = "locale";
const STORAGE_PREFIX = "runapi-chat:";
const MAX_ATTACHMENT_SIZE = 10 * 1024 * 1024;
const IMAGE_SEND_TARGET_BYTES = 1024 * 1024;
const API_PORTAL_URL = String(import.meta.env.VITE_API_PORTAL_URL || "https://runapi.net").trim() || "https://runapi.net";
const SAVE_DEBOUNCE_MS = 180;
const PLATFORM_API_ROOT = "/api/openai/v1";
const PLATFORM_API_KEY_PLACEHOLDER = "platform-session";

const messages = {
  zh: {
    settings: "设置",
    sessions: "对话记录",
    sessionsHint: "保存在服务器",
    sessionsHintS3: "同步到云端对象存储",
    newSession: "新建",
    rename: "重命名",
    delete: "删除",
    emptySession: "未选择会话",
    defaultModel: "默认模型",
    syncModels: "同步模型",
    composerPlaceholder: "输入消息，Enter 发送，Shift+Enter 换行",
    imageComposerPlaceholder: "输入图片提示词，Enter 生成图片，Shift+Enter 换行",
    sending: "发送中",
    send: "发送",
    settingsTitle: "API 设置",
    getApi: "点击获取 API",
    baseUrl: "Base URL /v1",
    apiKey: "API Key",
    systemPrompt: "系统提示词",
    systemPromptPlaceholder: "可选，例如：你是一位专业助手。",
    settingsHint: "请填写以 /v1 结尾的地址，先同步模型并选择默认模型，再点击保存。",
    baseUrlLockedHint: "Base URL 已由环境变量预设并锁定，当前页面不能修改。",
    storageMode: "历史存储",
    storageHint: "默认保存在当前浏览器。启用 S3 后，会把会话历史同步到你的对象存储。",
    storageBrowser: "浏览器",
    storageS3: "S3",
    s3Endpoint: "S3 Endpoint",
    s3Region: "S3 Region",
    s3Bucket: "Bucket",
    s3ObjectKey: "对象路径",
    s3AccessKeyId: "Access Key ID",
    s3SecretAccessKey: "Secret Access Key",
    s3SessionToken: "Session Token",
    s3SessionTokenPlaceholder: "可选，使用临时凭证时填写",
    s3ForcePathStyle: "Path-Style 地址",
    s3ConfigHint: "Bucket 需要允许当前域名进行 GET/PUT/HEAD，并放行 Authorization 与 x-amz-* 请求头。",
    s3CorsTooltipTitle: "Bucket CORS 怎么配",
    s3CorsTooltipText: "前端会直接对对象存储发起带签名的 GET/PUT 请求，所以 Bucket 需要放行当前页面域名，并允许 Authorization 与 x-amz-* 请求头。",
    s3Incomplete: "请先把 S3 必填项补完整。",
    s3SyncNow: "立即上传",
    s3PullNow: "拉取云端",
    s3SyncSuccess: "云端会话已上传",
    s3PullSuccess: "已加载云端会话",
    s3EmptyRemote: "云端还没有会话文件。",
    s3SyncFailed: "S3 上传失败",
    s3PullFailed: "S3 加载失败",
    directCorsBlocked: "目标接口暂时无法访问，请稍后重试。",
    cancel: "取消",
    save: "保存",
    saveRequired: "请先填写地址、API Key，并选择默认模型。",
    modelsSynced: "模型列表已更新",
    saveSuccess: "设置已保存",
    modelFetchFailed: "获取模型失败",
    requestFailed: "请求失败",
    emptyResponse: "接口返回成功，但没有解析到文本内容。",
    emptyImageResponse: "接口返回成功，但没有解析到图片内容。",
    noContent: "接口没有返回内容。",
    attachFiles: "附件",
    attachmentTooLarge: "文件过大，请将单个文件控制在 10 MB 以内。",
    attachmentReadFailed: "读取附件失败",
    removeAttachment: "删除附件",
    emptyMessage: "请先输入消息或选择附件。",
    imagePromptRequired: "图片模型需要文字提示词才能生成图片。",
    imageRequestFailed: "图片生成失败",
    imageConfigCount: "张数",
    imageConfigAspect: "比例",
    imageConfigResolution: "档位",
    imageConfigSize: "分辨率",
    imageConfigQuality: "质量",
    imageConfigBackground: "背景",
    imageConfigFormat: "格式",
    imageConfigCompression: "压缩",
    imageConfigModeration: "安全",
    imageConfigModerationHint: "控制图片安全过滤强度。默认 auto 更稳；low 会更宽松，但仍会遵守接口安全策略。",
    imageQuality_auto: "自动",
    imageQuality_low: "低",
    imageQuality_medium: "中",
    imageQuality_high: "高",
    imageBackground_auto: "自动",
    imageBackground_opaque: "实底",
    imageBackground_transparent: "透明",
    imageModeration_auto: "自动",
    imageModeration_low: "低限制",
    syncModelsShort: "同步",
    assistantGeneratingImage: "正在生成图片",
    useAsImageReference: "作为参考图",
    downloadOriginalImage: "下载原图",
    closePreview: "关闭预览",
    assistantThinking: "正在思考",
    pauseReply: "暂停回复",
    responseStopped: "当前回复已暂停。",
    responseStoppedNotice: "已暂停当前回复",
    copySuccess: "复制成功",
    copyFailed: "复制失败"
  },
  en: {
    settings: "Settings",
    sessions: "History",
    sessionsHint: "Stored on server",
    sessionsHintS3: "Synced to cloud object storage",
    newSession: "New",
    rename: "Rename",
    delete: "Delete",
    emptySession: "No session selected",
    defaultModel: "Default Model",
    syncModels: "Sync Models",
    composerPlaceholder: "Type a message. Enter to send, Shift+Enter for a new line.",
    imageComposerPlaceholder: "Type an image prompt. Enter to generate, Shift+Enter for a new line.",
    sending: "Sending",
    send: "Send",
    settingsTitle: "API Settings",
    getApi: "Get API",
    baseUrl: "Base URL /v1",
    apiKey: "API Key",
    systemPrompt: "System Prompt",
    systemPromptPlaceholder: "Optional, for example: You are a professional assistant.",
    settingsHint: "Use a base URL ending with /v1, sync models first, choose a default model, then save.",
    baseUrlLockedHint: "Base URL is preset by environment variables and cannot be changed here.",
    storageMode: "History Storage",
    storageHint: "Browser storage stays the default. Enable S3 to sync chat history to your object storage.",
    storageBrowser: "Browser",
    storageS3: "S3",
    s3Endpoint: "S3 Endpoint",
    s3Region: "S3 Region",
    s3Bucket: "Bucket",
    s3ObjectKey: "Object Key",
    s3AccessKeyId: "Access Key ID",
    s3SecretAccessKey: "Secret Access Key",
    s3SessionToken: "Session Token",
    s3SessionTokenPlaceholder: "Optional, only for temporary credentials",
    s3ForcePathStyle: "Path-Style URL",
    s3ConfigHint: "Your bucket must allow GET/PUT/HEAD from this origin and allow Authorization plus x-amz-* headers.",
    s3CorsTooltipTitle: "Bucket CORS Setup",
    s3CorsTooltipText: "This app sends signed GET/PUT requests directly from the browser, so your bucket must allow this page origin and allow Authorization plus x-amz-* headers.",
    s3Incomplete: "Please complete the required S3 fields first.",
    s3SyncNow: "Upload Now",
    s3PullNow: "Load Remote",
    s3SyncSuccess: "Remote chat history uploaded",
    s3PullSuccess: "Remote chat history loaded",
    s3EmptyRemote: "No remote chat file exists yet.",
    s3SyncFailed: "S3 upload failed",
    s3PullFailed: "S3 load failed",
    directCorsBlocked: "The target API is temporarily unavailable. Please try again later.",
    cancel: "Cancel",
    save: "Save",
    saveRequired: "Please fill the URL, API Key, and choose a default model.",
    modelsSynced: "Models synced",
    saveSuccess: "Settings saved",
    modelFetchFailed: "Failed to fetch models",
    requestFailed: "Request failed",
    emptyResponse: "The request succeeded, but no text could be parsed.",
    emptyImageResponse: "The request succeeded, but no image could be parsed.",
    noContent: "The API returned no content.",
    attachFiles: "Attach",
    attachmentTooLarge: "File is too large. Keep each file within 10 MB.",
    attachmentReadFailed: "Failed to read attachment",
    removeAttachment: "Remove attachment",
    emptyMessage: "Type a message or attach a file first.",
    imagePromptRequired: "An image prompt is required to generate images.",
    imageRequestFailed: "Image generation failed",
    imageConfigCount: "Count",
    imageConfigAspect: "Aspect",
    imageConfigResolution: "Scale",
    imageConfigSize: "Size",
    imageConfigQuality: "Quality",
    imageConfigBackground: "Background",
    imageConfigFormat: "Format",
    imageConfigCompression: "Compression",
    imageConfigModeration: "Safety",
    imageConfigModerationHint: "Controls image safety filtering. Auto is the steady default; low is more permissive while still following the API safety policy.",
    imageQuality_auto: "Auto",
    imageQuality_low: "Low",
    imageQuality_medium: "Medium",
    imageQuality_high: "High",
    imageBackground_auto: "Auto",
    imageBackground_opaque: "Opaque",
    imageBackground_transparent: "Transparent",
    imageModeration_auto: "Auto",
    imageModeration_low: "Low",
    syncModelsShort: "Sync",
    assistantGeneratingImage: "Generating image",
    useAsImageReference: "Use as reference",
    downloadOriginalImage: "Download",
    closePreview: "Close preview",
    assistantThinking: "Thinking",
    pauseReply: "Pause reply",
    responseStopped: "This reply was paused.",
    responseStoppedNotice: "Reply paused",
    copySuccess: "Copied",
    copyFailed: "Copy failed"
  }
};

const ENV_DEFAULT_BASE_URL = String(import.meta.env.VITE_DEFAULT_BASE_URL || "")
  .trim()
  .replace(/\/$/, "");
const ENV_BRAND_ICON = String(import.meta.env.VITE_BRAND_ICON || "n").trim() || "n";
const ENV_BRAND_ANIMATED_TEXT = String(import.meta.env.VITE_BRAND_ANIMATED_TEXT || "nu").trim() || "nu";
const ENV_BRAND_STATIC_TEXT = String(import.meta.env.VITE_BRAND_STATIC_TEXT || "ai").trim() || "ai";
const REQUEST_MODE = "proxy";
const ENABLE_BACKGROUND_RECOVERY =
  /^(1|true|yes|on)$/i.test(String(import.meta.env.VITE_ENABLE_BACKGROUND_RECOVERY || "").trim());
const baseUrlLocked =
  !!ENV_DEFAULT_BASE_URL &&
  /^(1|true|yes|on)$/i.test(String(import.meta.env.VITE_LOCK_BASE_URL || "").trim());
const DEFAULT_S3_OBJECT_KEY = "runapi-chat/sessions.json";
const RESPONSE_POLL_INTERVAL_MS = 2000;
const MAX_CONTEXT_MESSAGES = Number.parseInt(String(import.meta.env.VITE_MAX_CONTEXT_MESSAGES || "12"), 10) || 12;
const MAX_CODE_CONTEXT_MESSAGES =
  Number.parseInt(String(import.meta.env.VITE_MAX_CODE_CONTEXT_MESSAGES || "20"), 10) || 20;
const MAX_TEXT_ATTACHMENT_CHARS =
  Number.parseInt(String(import.meta.env.VITE_MAX_TEXT_ATTACHMENT_CHARS || "6000"), 10) || 6000;
const MAX_HISTORY_MESSAGE_CHARS =
  Number.parseInt(String(import.meta.env.VITE_MAX_HISTORY_MESSAGE_CHARS || "4000"), 10) || 4000;
const MAX_CODE_HISTORY_MESSAGE_CHARS =
  Number.parseInt(String(import.meta.env.VITE_MAX_CODE_HISTORY_MESSAGE_CHARS || "12000"), 10) || 12000;
const MAX_TITLE_CONTEXT_CHARS =
  Number.parseInt(String(import.meta.env.VITE_MAX_TITLE_CONTEXT_CHARS || "1200"), 10) || 1200;

const defaultS3Config = () => ({
  endpoint: "",
  region: "",
  bucket: "",
  objectKey: DEFAULT_S3_OBJECT_KEY,
  accessKeyId: "",
  secretAccessKey: "",
  sessionToken: "",
  forcePathStyle: true
});

const defaultImageGenerationConfig = () => ({
  n: 1,
  size: "1024x1024",
  aspect: "1:1",
  resolution: "1k",
  quality: "auto",
  background: "auto",
  output_format: "png",
  output_compression: 100,
  moderation: "auto"
});

const defaultConfig = () => ({
  baseUrl: ENV_DEFAULT_BASE_URL,
  apiKey: "",
  model: "",
  systemPrompt: "",
  chatApiMode: "auto",
  imageExpertMode: false,
  imageGeneration: defaultImageGenerationConfig(),
  availableModels: [],
  storageMode: "browser",
  s3: defaultS3Config()
});

const config = ref(defaultConfig());
const sessions = ref([]);
const currentSessionId = ref("");
const editingSessionId = ref("");
const draft = ref("");
const sending = ref(false);
const loadingModels = ref(false);
const openSettings = ref(false);
const adminPanelOpen = ref(false);
const redeemOpen = ref(false);
const redeemCode = ref("");
const redeemLoading = ref(false);
const authChecked = ref(false);
const authLoading = ref(false);
const authUser = ref(null);
const authMode = ref("login");
const currentPath = ref("/");
const authForm = ref({
  name: "",
  email: "",
  password: ""
});
const messageBox = ref(null);
const sidebarPanel = ref(null);
const sessionListRef = ref(null);
const fileInput = ref(null);
const locale = ref("zh");
const showMobileSidebar = ref(false);
const pendingAttachments = ref([]);
const editingMessageId = ref("");
const editingMessageDraft = ref("");
const editingMessageAttachments = ref([]);
const previewOpen = ref(false);
const previewAttachment = ref(null);
const s3Syncing = ref(false);
const s3LoadingRemote = ref(false);
const s3StatusMessage = ref("");
const s3StatusTone = ref("info");
const isMobileLayout = ref(false);
const sessionListScrollTop = ref(0);
const sessionListViewportHeight = ref(0);
let handleResize = null;
let handleVisibilityChange = null;
let handleOnline = null;
let handlePageHide = null;
let handlePopState = null;
let workspaceInitialized = false;
let proxyUnavailable = false;
let proxyFallbackUntil = 0;
let s3RemotePrimed = false;
let s3RemoteFingerprint = "";
let activeRequestController = null;
let pendingResponseTimer = null;
let pendingResponseRecovery = false;
let scrollFrame = null;
let saveTimer = null;
let saveIdleHandle = null;
let savePendingPromise = null;
let resolveSavePendingPromise = null;
let flushSavePromise = null;
let serverStateSavePromise = null;
let lastVisibilityResumeAt = 0;
let lastStreamingMessageSource = "";
let lastStreamingMessageHtml = "";
const optimizedImageDataUrlCache = new Map();
const titleSyncingSessionIds = new Set();
const parsedMessageCache = new Map();
const SESSION_LIST_OVERSCAN = 6;
const PROXY_RECOVERY_RETRY_MS = 8000;

const localeOptions = [
  { label: "中文", value: "zh" },
  { label: "EN", value: "en" }
];

const defaultImageCountOptions = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10];
const imageAspectOptions = ["1:1", "16:9", "9:16", "4:3", "3:4", "3:2", "2:3", "21:9", "3:1", "1:3"];
const imageResolutionOptions = ["1k", "2k", "4k"];
const imageQualityOptions = ["auto", "low", "medium", "high"];
const allImageBackgroundOptions = ["auto", "opaque", "transparent"];
const gptImage2BackgroundOptions = ["auto", "opaque"];
const imageFormatOptions = ["png", "jpeg", "webp"];
const imageModerationOptions = ["auto", "low"];

const currentSession = computed(() =>
  sessions.value.find((session) => session.id === currentSessionId.value)
);

const currentMessages = computed(() => getSessionCurrentPath(currentSession.value));

const availableModels = computed(() => config.value.availableModels || []);
const imageCountOptions = computed(() => getImageCountOptions(config.value.model));
const imageSizeOptions = computed(() => getImageSizeOptions(config.value.model));
const imageBackgroundOptions = computed(() => getImageBackgroundOptions(config.value.model));
const isAdminUser = computed(() => authUser.value?.role === "admin");
const isAuthRoute = computed(() => currentPath.value === "/login" || currentPath.value === "/register");
const isHomeRoute = computed(() => currentPath.value === "/");
const authUserInitial = computed(() => {
  const source = String(authUser.value?.name || authUser.value?.email || "U").trim();
  return source.slice(0, 1).toUpperCase();
});
const authUserDisplayName = computed(() => authUser.value?.name || authUser.value?.email || "用户");
const composerPlaceholder = computed(() =>
  isImageGenerationModel() ? t("imageComposerPlaceholder") : t("composerPlaceholder")
);
const syncModelsButtonLabel = computed(() => t("syncModels"));
const storageModeOptions = computed(() => [
  { label: t("storageBrowser"), value: "browser" },
  { label: t("storageS3"), value: "s3" }
]);
const isS3Mode = computed(() => config.value.storageMode === "s3");
const sessionsStorageHint = computed(() =>
  config.value.storageMode === "s3" ? t("sessionsHintS3") : t("sessionsHint")
);
const sessionListTopInset = computed(() => 16);
const sessionListItemHeight = computed(() => (isMobileLayout.value ? 118 : 98));
const virtualSessionRange = computed(() => {
  const total = sessions.value.length;
  const itemHeight = sessionListItemHeight.value;
  const topInset = sessionListTopInset.value;
  const viewportHeight = sessionListViewportHeight.value || itemHeight * Math.min(total || 1, 6);
  const visibleCount = Math.max(1, Math.ceil(viewportHeight / itemHeight));
  const normalizedScrollTop = Math.max(sessionListScrollTop.value - topInset, 0);
  const startIndex = Math.max(0, Math.floor(normalizedScrollTop / itemHeight) - SESSION_LIST_OVERSCAN);
  const endIndex = Math.min(total, startIndex + visibleCount + SESSION_LIST_OVERSCAN * 2);

  return {
    startIndex,
    endIndex,
    itemHeight
  };
});
const visibleSessions = computed(() =>
  sessions.value.slice(virtualSessionRange.value.startIndex, virtualSessionRange.value.endIndex).map((session, index) => ({
    session,
    offsetTop:
      sessionListTopInset.value + (virtualSessionRange.value.startIndex + index) * virtualSessionRange.value.itemHeight
  }))
);
const virtualSessionListHeight = computed(() =>
  Math.max(
    sessionListTopInset.value + sessions.value.length * virtualSessionRange.value.itemHeight + 28,
    sessionListViewportHeight.value || 0
  )
);
const brandIconText = computed(() => ENV_BRAND_ICON);
const brandAnimatedLetters = computed(() =>
  Array.from(ENV_BRAND_ANIMATED_TEXT).map((letter) => (letter === " " ? "\u00A0" : letter))
);
const brandStaticText = computed(() => ENV_BRAND_STATIC_TEXT);
const brandDisplayName = computed(() => `${ENV_BRAND_ANIMATED_TEXT}${ENV_BRAND_STATIC_TEXT}`.trim());
const isS3Ready = computed(() => isS3ConfigComplete(config.value.s3));
const s3CorsPolicyExample = computed(() => JSON.stringify(buildSuggestedCorsPolicy(), null, 2));

function mergeConfigWithEnv(rawConfig = {}) {
  const nextConfig = {
    ...defaultConfig(),
    ...rawConfig,
    chatApiMode: rawConfig?.chatApiMode === "chat" || rawConfig?.chatApiMode === "responses"
      ? rawConfig.chatApiMode
      : "auto",
    imageExpertMode: false,
    imageGeneration: normalizeImageGenerationConfig(rawConfig?.imageGeneration),
    storageMode: rawConfig?.storageMode === "s3" ? "s3" : "browser",
    s3: normalizeS3Config(rawConfig?.s3)
  };
  if (!nextConfig.baseUrl && ENV_DEFAULT_BASE_URL) {
    nextConfig.baseUrl = ENV_DEFAULT_BASE_URL;
  }
  if (baseUrlLocked) {
    nextConfig.baseUrl = ENV_DEFAULT_BASE_URL;
  }
  return nextConfig;
}

const textEncoder = new TextEncoder();

function clampNumber(value, min, max, fallback) {
  const number = Number(value);
  if (!Number.isFinite(number)) return fallback;
  return Math.min(max, Math.max(min, number));
}

function normalizeImageGenerationConfig(rawConfig = {}) {
  const defaults = defaultImageGenerationConfig();
  const next = {
    ...defaults,
    ...rawConfig
  };
  next.n = Math.round(clampNumber(next.n, 1, 10, defaults.n));
  if (!getAllImageSizeOptions().includes(next.size)) next.size = defaults.size;
  if (!imageAspectOptions.includes(next.aspect)) next.aspect = defaults.aspect;
  if (!imageResolutionOptions.includes(next.resolution)) next.resolution = defaults.resolution;
  if (!imageQualityOptions.includes(next.quality)) next.quality = defaults.quality;
  if (!allImageBackgroundOptions.includes(next.background)) next.background = defaults.background;
  if (!imageFormatOptions.includes(next.output_format)) next.output_format = defaults.output_format;
  next.output_compression = Math.round(
    clampNumber(next.output_compression, 0, 100, defaults.output_compression)
  );
  if (!imageModerationOptions.includes(next.moderation)) next.moderation = defaults.moderation;
  return next;
}

function isFlexibleImageSizeModel(model) {
  return isGptImage2Model(model);
}

function isGptImage2Model(model) {
  const modelId = String(model || "").toLowerCase();
  return modelId.includes("gpt-image-2");
}

function roundToMultiple(value, multiple, mode = "round") {
  const normalized = Number(value) || 0;
  const divided = normalized / multiple;
  if (mode === "floor") return Math.max(multiple, Math.floor(divided) * multiple);
  return Math.max(multiple, Math.round(divided) * multiple);
}

function parseAspectRatio(aspect) {
  const [rawWidth, rawHeight] = String(aspect || "1:1").split(":");
  const width = Number(rawWidth);
  const height = Number(rawHeight);
  if (!Number.isFinite(width) || !Number.isFinite(height) || width <= 0 || height <= 0) {
    return { width: 1, height: 1 };
  }
  return { width, height };
}

function resolveFlexibleImageSize(aspect, resolution) {
  const { width: aspectWidth, height: aspectHeight } = parseAspectRatio(aspect);
  const ratio = aspectWidth / aspectHeight;
  const targetLongEdge =
    resolution === "4k"
      ? 3840
      : resolution === "2k"
        ? 2048
        : ratio === 1
          ? 1024
          : 1536;
  const maxPixels = 8294400;

  let width;
  let height;
  if (ratio >= 1) {
    width = targetLongEdge;
    height = targetLongEdge / ratio;
  } else {
    height = targetLongEdge;
    width = targetLongEdge * ratio;
  }

  width = roundToMultiple(width, 16);
  height = roundToMultiple(height, 16);

  if (width * height > maxPixels) {
    const scale = Math.sqrt(maxPixels / (width * height));
    width = roundToMultiple(width * scale, 16, "floor");
    height = roundToMultiple(height * scale, 16, "floor");
  }

  while (width * height > maxPixels) {
    if (width >= height) {
      width = Math.max(16, width - 16);
    } else {
      height = Math.max(16, height - 16);
    }
  }

  return `${Math.min(width, 3840)}x${Math.min(height, 3840)}`;
}

function getAllImageSizeOptions() {
  return [
    "auto",
    "256x256",
    "512x512",
    "1024x1024",
    "1536x1024",
    "1024x1536",
    "1792x1024",
    "1024x1792"
  ];
}

function getImageCountOptions(model) {
  const modelId = String(model || "").toLowerCase();
  if (modelId.includes("dall-e-3") || modelId.includes("dalle-3")) return [1];
  return defaultImageCountOptions;
}

function getImageSizeOptions(model) {
  const modelId = String(model || "").toLowerCase();
  if (modelId.includes("dall-e-2") || modelId.includes("dalle-2")) {
    return ["256x256", "512x512", "1024x1024"];
  }
  if (modelId.includes("dall-e-3") || modelId.includes("dalle-3")) {
    return ["1024x1024", "1792x1024", "1024x1792"];
  }
  return ["auto", "1024x1024", "1536x1024", "1024x1536"];
}

function getImageBackgroundOptions(model) {
  return isGptImage2Model(model) ? gptImage2BackgroundOptions : allImageBackgroundOptions;
}

function normalizeS3Endpoint(endpoint) {
  const text = String(endpoint || "").trim();
  if (!text) return "";
  const withProtocol = /^https?:\/\//i.test(text) ? text : `https://${text}`;
  return withProtocol.replace(/\/$/, "");
}

function normalizeS3ObjectKey(objectKey) {
  const key = String(objectKey || DEFAULT_S3_OBJECT_KEY).trim().replace(/^\/+/, "");
  return key || DEFAULT_S3_OBJECT_KEY;
}

function normalizeS3Config(rawConfig = {}) {
  return {
    ...defaultS3Config(),
    ...rawConfig,
    endpoint: normalizeS3Endpoint(rawConfig?.endpoint),
    objectKey: normalizeS3ObjectKey(rawConfig?.objectKey),
    forcePathStyle: rawConfig?.forcePathStyle !== false
  };
}

function isS3ConfigComplete(s3Config) {
  const configValue = normalizeS3Config(s3Config);
  return !!(
    configValue.region &&
    configValue.bucket &&
    configValue.accessKeyId &&
    configValue.secretAccessKey
  );
}

function getSuggestedS3Origins() {
  if (typeof window !== "undefined" && window.location?.origin) {
    return [window.location.origin];
  }
  return ["https://chat.runapi.net"];
}

function buildSuggestedCorsPolicy() {
  return [
    {
      AllowedOrigins: getSuggestedS3Origins(),
      AllowedMethods: ["GET", "PUT", "HEAD"],
      AllowedHeaders: ["*"],
      ExposeHeaders: ["ETag"],
      MaxAgeSeconds: 3600
    }
  ];
}

function getS3Fingerprint(s3Config) {
  const configValue = normalizeS3Config(s3Config);
  return [
    configValue.endpoint,
    configValue.region,
    configValue.bucket,
    configValue.objectKey,
    configValue.accessKeyId,
    configValue.forcePathStyle ? "path" : "virtual"
  ].join("|");
}

function markS3Primed(s3Config = config.value.s3) {
  s3RemotePrimed = true;
  s3RemoteFingerprint = getS3Fingerprint(s3Config);
}

function resetS3PrimedState() {
  s3RemotePrimed = false;
  s3RemoteFingerprint = "";
}

function isS3Primed() {
  return s3RemotePrimed && s3RemoteFingerprint === getS3Fingerprint(config.value.s3);
}

function setS3Status(tone, message) {
  s3StatusTone.value = tone;
  s3StatusMessage.value = message;
}

function encodeRfc3986(value) {
  return encodeURIComponent(String(value || "")).replace(
    /[!'()*]/g,
    (char) => `%${char.charCodeAt(0).toString(16).toUpperCase()}`
  );
}

function encodeS3ObjectKeyPath(objectKey) {
  return normalizeS3ObjectKey(objectKey)
    .split("/")
    .map((segment) => encodeRfc3986(segment))
    .join("/");
}

function toHex(buffer) {
  return Array.from(new Uint8Array(buffer))
    .map((byte) => byte.toString(16).padStart(2, "0"))
    .join("");
}

function getAwsDateParts(date = new Date()) {
  const amzDate = date.toISOString().replace(/[:-]|\.\d{3}/g, "");
  return {
    amzDate,
    dateStamp: amzDate.slice(0, 8)
  };
}

async function sha256Hex(value) {
  const payload = typeof value === "string" ? textEncoder.encode(value) : value;
  const hash = await crypto.subtle.digest("SHA-256", payload);
  return toHex(hash);
}

async function hmacSha256(keyBytes, value) {
  const cryptoKey = await crypto.subtle.importKey(
    "raw",
    keyBytes,
    { name: "HMAC", hash: "SHA-256" },
    false,
    ["sign"]
  );
  const payload = typeof value === "string" ? textEncoder.encode(value) : value;
  return new Uint8Array(await crypto.subtle.sign("HMAC", cryptoKey, payload));
}

async function getAwsSigningKey(secretAccessKey, dateStamp, region, service = "s3") {
  const kDate = await hmacSha256(textEncoder.encode(`AWS4${secretAccessKey}`), dateStamp);
  const kRegion = await hmacSha256(kDate, region);
  const kService = await hmacSha256(kRegion, service);
  return hmacSha256(kService, "aws4_request");
}

function buildS3RequestUrl(s3Config) {
  const configValue = normalizeS3Config(s3Config);
  const endpoint = configValue.endpoint || `https://s3.${configValue.region}.amazonaws.com`;
  const url = new URL(endpoint);
  const basePath = url.pathname.replace(/\/+$/, "");
  const objectPath = encodeS3ObjectKeyPath(configValue.objectKey);

  if (configValue.forcePathStyle) {
    url.pathname = `${basePath}/${encodeRfc3986(configValue.bucket)}/${objectPath}`.replace(/\/{2,}/g, "/");
  } else {
    url.hostname = `${configValue.bucket}.${url.hostname}`;
    url.pathname = `${basePath}/${objectPath}`.replace(/\/{2,}/g, "/");
  }

  return url;
}

function buildCanonicalQuery(url) {
  return [...url.searchParams.entries()]
    .sort(([leftKey, leftValue], [rightKey, rightValue]) => {
      if (leftKey === rightKey) return leftValue.localeCompare(rightValue);
      return leftKey.localeCompare(rightKey);
    })
    .map(([key, value]) => `${encodeRfc3986(key)}=${encodeRfc3986(value)}`)
    .join("&");
}

function normalizeHeaderValue(value) {
  return String(value || "").trim().replace(/\s+/g, " ");
}

async function buildS3SignedRequest(s3Config, method, body = "") {
  if (!window.crypto?.subtle) {
    throw new Error("Web Crypto is required for S3 signing.");
  }

  const configValue = normalizeS3Config(s3Config);
  const url = buildS3RequestUrl(configValue);
  const { amzDate, dateStamp } = getAwsDateParts();
  const requestBody = method === "PUT" ? String(body || "") : "";
  const payloadHash = await sha256Hex(requestBody);
  const signingHeaders = [
    ["host", url.host],
    ["x-amz-content-sha256", payloadHash],
    ["x-amz-date", amzDate]
  ];

  if (configValue.sessionToken) {
    signingHeaders.push(["x-amz-security-token", configValue.sessionToken]);
  }

  if (method === "PUT") {
    signingHeaders.push(["content-type", "application/json"]);
  }

  const sortedHeaders = signingHeaders
    .map(([key, value]) => [key.toLowerCase(), normalizeHeaderValue(value)])
    .sort(([leftKey], [rightKey]) => leftKey.localeCompare(rightKey));
  const canonicalHeaders = sortedHeaders.map(([key, value]) => `${key}:${value}\n`).join("");
  const signedHeaders = sortedHeaders.map(([key]) => key).join(";");
  const canonicalRequest = [
    method,
    url.pathname || "/",
    buildCanonicalQuery(url),
    canonicalHeaders,
    signedHeaders,
    payloadHash
  ].join("\n");
  const credentialScope = `${dateStamp}/${configValue.region}/s3/aws4_request`;
  const stringToSign = [
    "AWS4-HMAC-SHA256",
    amzDate,
    credentialScope,
    await sha256Hex(textEncoder.encode(canonicalRequest))
  ].join("\n");
  const signingKey = await getAwsSigningKey(
    configValue.secretAccessKey,
    dateStamp,
    configValue.region
  );
  const signature = toHex(await hmacSha256(signingKey, stringToSign));
  const headers = new Headers();

  for (const [key, value] of sortedHeaders) {
    headers.set(key, value);
  }
  headers.set(
    "Authorization",
    `AWS4-HMAC-SHA256 Credential=${configValue.accessKeyId}/${credentialScope}, SignedHeaders=${signedHeaders}, Signature=${signature}`
  );

  return {
    url: url.toString(),
    headers,
    body: method === "PUT" ? requestBody : undefined
  };
}

function parseS3Error(text) {
  const xmlMessage = String(text || "").match(/<Message>([\s\S]*?)<\/Message>/i);
  return xmlMessage?.[1]?.trim() || String(text || "").trim();
}

async function formatS3ResponseError(response) {
  const text = await response.text().catch(() => "");
  const message = parseS3Error(text);
  return `HTTP ${response.status}: ${message || response.statusText || "S3 request failed"}`;
}

async function fetchS3Json(s3Config) {
  const signedRequest = await buildS3SignedRequest(s3Config, "GET");
  const response = await fetch(signedRequest.url, {
    method: "GET",
    headers: signedRequest.headers
  });

  if (response.status === 404) return null;
  if (!response.ok) {
    throw new Error(await formatS3ResponseError(response));
  }

  return response.json();
}

async function putS3Json(s3Config, payload) {
  const signedRequest = await buildS3SignedRequest(s3Config, "PUT", JSON.stringify(payload));
  const response = await fetch(signedRequest.url, {
    method: "PUT",
    headers: signedRequest.headers,
    body: signedRequest.body
  });

  if (!response.ok) {
    throw new Error(await formatS3ResponseError(response));
  }
}

function buildChatStateSnapshot() {
  return {
    currentSessionId: currentSessionId.value,
    sessions: toPlain(sessions.value),
    updatedAt: now(),
    version: 1
  };
}

function buildRemoteConfigSnapshot() {
  return {
    baseUrl: config.value.baseUrl,
    apiKey: config.value.apiKey,
    model: config.value.model,
    systemPrompt: config.value.systemPrompt,
    chatApiMode: config.value.chatApiMode,
    availableModels: toPlain(config.value.availableModels || []),
    locale: locale.value
  };
}

function buildRemoteStateSnapshot() {
  return {
    version: 2,
    updatedAt: now(),
    appConfig: buildRemoteConfigSnapshot(),
    chatState: buildChatStateSnapshot()
  };
}

function restoreChatState(chatState) {
  const storedSessions = Array.isArray(chatState)
    ? chatState
    : Array.isArray(chatState?.sessions)
      ? chatState.sessions
      : [];

  if (!storedSessions.length) return false;

  sessions.value = storedSessions.map((session) => normalizeSession(session));
  currentSessionId.value =
    chatState?.currentSessionId &&
    storedSessions.some((session) => session.id === chatState.currentSessionId)
      ? chatState.currentSessionId
      : storedSessions[0].id;
  return true;
}

function applyRemoteState(remoteState) {
  let changed = false;

  if (remoteState?.appConfig && typeof remoteState.appConfig === "object") {
    const remoteConfig = remoteState.appConfig;
    config.value = mergeConfigWithEnv({
      ...toPlain(config.value),
      baseUrl: remoteConfig.baseUrl ?? config.value.baseUrl,
      apiKey: remoteConfig.apiKey ?? config.value.apiKey,
      model: remoteConfig.model ?? config.value.model,
      systemPrompt: remoteConfig.systemPrompt ?? config.value.systemPrompt,
      chatApiMode: remoteConfig.chatApiMode ?? config.value.chatApiMode,
      availableModels: Array.isArray(remoteConfig.availableModels)
        ? remoteConfig.availableModels
        : config.value.availableModels,
      storageMode: config.value.storageMode,
      s3: config.value.s3
    });

    if (remoteConfig.locale === "zh" || remoteConfig.locale === "en") {
      locale.value = remoteConfig.locale;
    }
    changed = true;
  }

  if (restoreChatState(remoteState?.chatState ?? remoteState)) {
    changed = true;
  }

  return changed;
}

function toPlain(value) {
  if (typeof structuredClone === "function") {
    try {
      return structuredClone(value);
    } catch {}
  }
  return JSON.parse(JSON.stringify(value));
}

function localStorageGet(key) {
  try {
    const raw = window.localStorage.getItem(`${STORAGE_PREFIX}${key}`);
    return raw ? JSON.parse(raw) : undefined;
  } catch {
    return undefined;
  }
}

function localStorageSet(key, value) {
  try {
    window.localStorage.setItem(`${STORAGE_PREFIX}${key}`, JSON.stringify(value));
  } catch {}
}

function normalizeAppPath(pathname = "/") {
  const path = String(pathname || "/").replace(/\/+$/, "") || "/";
  if (path === "/login" || path === "/register" || path === "/workspace" || path === "/account") return path;
  return "/";
}

function syncRouteFromLocation() {
  if (typeof window === "undefined") return;
  currentPath.value = normalizeAppPath(window.location.pathname);
  if (currentPath.value === "/register") authMode.value = "register";
  if (currentPath.value === "/login") authMode.value = "login";
}

function navigateTo(path, { replace = false } = {}) {
  const nextPath = normalizeAppPath(path);
  currentPath.value = nextPath;
  if (typeof window !== "undefined" && window.location.pathname !== nextPath) {
    window.history[replace ? "replaceState" : "pushState"]({}, "", nextPath);
  }
  if (nextPath === "/register") authMode.value = "register";
  if (nextPath === "/login") authMode.value = "login";
}

function goAuth(mode = "login") {
  setAuthMode(mode);
  navigateTo(mode === "register" ? "/register" : "/login");
}

async function goWorkspace() {
  if (!authUser.value) {
    goAuth("login");
    return;
  }
  navigateTo("/workspace");
  await initializeWorkspace();
}

async function openPlatformSettings() {
  if (!isAdminUser.value) return;
  await initializeWorkspace();
  openSettings.value = true;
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
  if (!response.ok) {
    throw new Error(payload?.error?.message || `HTTP ${response.status}`);
  }
  return payload;
}

function setAuthMode(mode) {
  authMode.value = mode === "register" ? "register" : "login";
  authForm.value.password = "";
  if (currentPath.value === "/login" || currentPath.value === "/register") {
    navigateTo(authMode.value === "register" ? "/register" : "/login", { replace: true });
  }
}

function formatMoney(cents = 0) {
  return `¥${(Number(cents || 0) / 100).toFixed(2)}`;
}

async function loadAuthSession() {
  try {
    const payload = await apiJson("/api/auth/me", { method: "GET" });
    authUser.value = payload.user || null;
  } catch {
    authUser.value = null;
  } finally {
    authChecked.value = true;
  }
}

async function refreshAuthUser() {
  const payload = await apiJson("/api/auth/me", { method: "GET" });
  authUser.value = payload.user || null;
}

async function loadPlatformConfig() {
  const payload = await apiJson("/api/platform/config", { method: "GET" });
  const models = Array.isArray(payload.models)
    ? payload.models.map((model) => model?.id).filter(Boolean)
    : [];
  config.value.baseUrl = payload.apiRoot || PLATFORM_API_ROOT;
  config.value.apiKey = PLATFORM_API_KEY_PLACEHOLDER;
  config.value.availableModels = models;
  if (models.length && (!config.value.model || !models.includes(config.value.model))) {
    config.value.model = models[0];
  }
}

async function loadServerState() {
  const payload = await apiJson("/api/user/state", { method: "GET" });
  const state = payload.state;
  if (!state) return false;
  if (state.locale === "zh" || state.locale === "en") locale.value = state.locale;
  config.value = mergeConfigWithEnv(state.config || {});
  return restoreChatState(state.chatState);
}

async function saveServerStateSnapshot() {
  if (!authUser.value) return;
  const payload = {
    config: config.value,
    chatState: buildChatStateSnapshot(),
    locale: locale.value
  };
  await apiJson("/api/user/state", {
    method: "PUT",
    body: JSON.stringify(payload)
  });
}

function handleAdminUserUpdated(user) {
  if (user?.id && user.id === authUser.value?.id) {
    authUser.value = { ...authUser.value, ...user };
  }
}

async function submitRedeemCode() {
  if (redeemLoading.value) return;
  if (!redeemCode.value.trim()) {
    ElMessage.error("请输入兑换码");
    return;
  }
  redeemLoading.value = true;
  try {
    const payload = await apiJson("/api/redeem", {
      method: "POST",
      body: JSON.stringify({ code: redeemCode.value })
    });
    authUser.value = payload.user || authUser.value;
    redeemCode.value = "";
    redeemOpen.value = false;
    ElMessage.success(`兑换成功，当前余额 ${formatMoney(authUser.value?.balanceCents)}`);
  } catch (error) {
    ElMessage.error(error.message || "兑换失败");
  } finally {
    redeemLoading.value = false;
  }
}

async function submitAuthForm() {
  if (authLoading.value) return;
  authLoading.value = true;
  try {
    const endpoint = authMode.value === "register" ? "/api/auth/register" : "/api/auth/login";
    const payload = await apiJson(endpoint, {
      method: "POST",
      body: JSON.stringify(authForm.value)
    });
    authUser.value = payload.user;
    authForm.value.password = "";
    ElMessage.success(authMode.value === "register" ? "注册成功" : "登录成功");
    await goWorkspace();
  } catch (error) {
    ElMessage.error(error.message || "操作失败");
  } finally {
    authLoading.value = false;
  }
}

async function logout() {
  if (authLoading.value) return;
  authLoading.value = true;
  try {
    await apiJson("/api/auth/logout", { method: "POST", body: "{}" });
    authUser.value = null;
    workspaceInitialized = false;
    sessions.value = [];
    currentSessionId.value = "";
    navigateTo("/", { replace: true });
    ElMessage.success("已退出");
  } catch (error) {
    ElMessage.error(error.message || "退出失败");
  } finally {
    authLoading.value = false;
  }
}

function t(key) {
  return messages[locale.value]?.[key] || messages.en[key] || messages.zh[key] || key;
}

function reportInternalError() {}

function now() {
  return Date.now();
}

function uid() {
  return `${now()}-${Math.random().toString(36).slice(2, 8)}`;
}

function isMobileViewport() {
  return typeof window !== "undefined" && window.matchMedia("(max-width: 760px)").matches;
}

function normalizeBaseUrl(baseUrl) {
  return String(baseUrl || "").replace(/\/$/, "");
}

function getApiRoot(baseUrl) {
  const normalized = normalizeBaseUrl(baseUrl);
  if (!normalized) return "";
  return normalized.endsWith("/v1") ? normalized : `${normalized}/v1`;
}

function getEffectiveBaseUrl() {
  return baseUrlLocked ? ENV_DEFAULT_BASE_URL : config.value.baseUrl;
}

function buildEndpoint(kind) {
  const apiRoot = getApiRoot(getEffectiveBaseUrl());
  if (!apiRoot) return "";
  if (kind === "models") return `${apiRoot}/models`;
  if (kind === "responses") return `${apiRoot}/responses`;
  if (kind === "images") return `${apiRoot}/images/generations`;
  if (kind === "image-edits") return `${apiRoot}/images/edits`;
  if (kind === "image-tasks") return `${apiRoot}/image-tasks`;
  return `${apiRoot}/chat/completions`;
}


function buildResponseEndpoint(responseId) {
  const apiRoot = getApiRoot(getEffectiveBaseUrl());
  if (!apiRoot || !responseId) return "";
  return `${apiRoot}/responses/${encodeURIComponent(responseId)}`;
}

function buildResponseCancelEndpoint(responseId) {
  const responseEndpoint = buildResponseEndpoint(responseId);
  return responseEndpoint ? `${responseEndpoint}/cancel` : "";
}

async function requestSessionTitle(session) {
  const body = buildTitlePromptPayload(session);
  if (!body) return "";

  const response = await proxyFetch(buildEndpoint("chat"), {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${config.value.apiKey}`
    },
    body: JSON.stringify(body),
    proxyKind: "chat"
  });

  if (!response.ok) return "";
  const json = await response.json().catch(() => ({}));
  return String(json?.choices?.[0]?.message?.content || "")
    .trim()
    .replace(/^["'`\s]+|["'`\s.]+$/g, "");
}

function shouldRetryDirect(response) {
  const contentType = String(response.headers.get("content-type") || "").toLowerCase();
  if (response.status === 404 || response.status === 405) return true;
  if (response.status >= 500) return false;
  return contentType.includes("text/html");
}

function isCrossOriginTarget(targetUrl) {
  try {
    const target = new URL(targetUrl, window.location.href);
    return target.origin !== window.location.origin;
  } catch {
    return false;
  }
}

function supportsBackgroundResponses() {
  if (!ENABLE_BACKGROUND_RECOVERY) return false;
  const responsesEndpoint = buildEndpoint("responses");
  if (!responsesEndpoint) return false;
  if (!isCrossOriginTarget(responsesEndpoint)) return true;
  if (REQUEST_MODE === "proxy") return true;
  if (REQUEST_MODE === "auto") return !proxyUnavailable;
  return false;
}

function createDirectCorsBlockedError() {
  const error = new Error(t("directCorsBlocked"));
  error.code = "DIRECT_CORS_BLOCKED";
  return error;
}

function isDirectCorsBlockedError(error) {
  return error?.code === "DIRECT_CORS_BLOCKED";
}

function markProxyUnavailable(durationMs = PROXY_RECOVERY_RETRY_MS) {
  proxyUnavailable = true;
  proxyFallbackUntil = now() + durationMs;
}

function resetProxyAvailability() {
  proxyUnavailable = false;
  proxyFallbackUntil = 0;
}

function shouldBypassProxy() {
  if (REQUEST_MODE !== "auto" || !proxyUnavailable) return false;
  if (proxyFallbackUntil && now() >= proxyFallbackUntil) {
    resetProxyAvailability();
    return false;
  }
  return true;
}

async function directFetch(targetUrl, requestInit) {
  try {
    return await fetch(targetUrl, requestInit);
  } catch (error) {
    if (error instanceof TypeError && isCrossOriginTarget(targetUrl)) {
      throw createDirectCorsBlockedError();
    }
    throw error;
  }
}

async function proxyRequest(targetUrl, proxyKind, requestInit) {
  const headers = new Headers(requestInit.headers || {});
  headers.set("x-target-url", targetUrl);
  return fetch("/__proxy", { ...requestInit, headers });
}

function formatTime(timestamp) {
  const date = new Date(timestamp);
  return `${date.getHours().toString().padStart(2, "0")}:${date.getMinutes().toString().padStart(2, "0")}`;
}

function formatSessionTime(timestamp) {
  const date = new Date(timestamp);
  const year = date.getFullYear();
  const month = `${date.getMonth() + 1}`.padStart(2, "0");
  const day = `${date.getDate()}`.padStart(2, "0");
  return `${year}-${month}-${day} ${formatTime(timestamp)}`;
}

function inferTitle(text) {
  const compact = text.replace(/\s+/g, " ").trim();
  if (!compact) return locale.value === "zh" ? "新会话" : "New Session";
  return compact;
}

function createMessage(role, content = "", extra = {}) {
  return {
    id: uid(),
    role,
    content,
    kind: "normal",
    pending: false,
    attachments: [],
    parentId: null,
    childrenIds: [],
    timestamp: now(),
    ...extra
  };
}

function getSessionMessageMap(session) {
  const map = new Map();
  for (const message of session?.messages || []) {
    if (message?.id) map.set(message.id, message);
  }
  return map;
}

function getSessionCurrentPath(session) {
  if (!session) return [];

  const map = getSessionMessageMap(session);
  let currentId = session.currentMessageId;

  if (!currentId && session.messages?.length) {
    currentId = session.messages[session.messages.length - 1]?.id || "";
  }

  const path = [];
  let cursor = currentId;

  while (cursor && map.has(cursor)) {
    const message = map.get(cursor);
    path.unshift(message);
    cursor = message.parentId || "";
  }

  if (!path.length && Array.isArray(session.messages)) {
    return session.messages;
  }

  return path;
}

function normalizeSession(session) {
  const rawMessages = Array.isArray(session?.messages) ? session.messages : [];
  const normalizedMessages = [];
  let previousId = null;

  for (const rawMessage of rawMessages) {
    const content = String(rawMessage?.content || "");
    const messageId = rawMessage?.id || uid();
    const parentId = rawMessage?.parentId ?? previousId;
    const normalized = {
      id: messageId,
      parentId,
      childrenIds: Array.isArray(rawMessage?.childrenIds) ? rawMessage.childrenIds.filter(Boolean) : [],
      role: rawMessage?.role || "assistant",
      content,
      kind: rawMessage?.kind === "error" || content.startsWith("Error:") ? "error" : "normal",
      pending: !!rawMessage?.pending,
      attachments: Array.isArray(rawMessage?.attachments) ? rawMessage.attachments : [],
      timestamp: rawMessage?.timestamp || now()
    };
    normalizedMessages.push(normalized);
    previousId = messageId;
  }

  for (let i = 0; i < normalizedMessages.length - 1; i += 1) {
    const current = normalizedMessages[i];
    const next = normalizedMessages[i + 1];
    if (next.parentId === current.id && !current.childrenIds.includes(next.id)) {
      current.childrenIds.push(next.id);
    }
  }

  const fallbackCurrentId = normalizedMessages[normalizedMessages.length - 1]?.id || "";

  return {
    ...session,
    lastResponseId: session?.lastResponseId || "",
    apiMode: "responses",
    titleSource: session?.titleSource || "manual",
    currentMessageId:
      session?.currentMessageId &&
      normalizedMessages.some((message) => message.id === session.currentMessageId)
        ? session.currentMessageId
        : fallbackCurrentId,
    messages: normalizedMessages
  };
}

function formatBytes(bytes) {
  const size = Number(bytes || 0);
  if (size < 1024) return `${size} B`;
  if (size < 1024 * 1024) return `${(size / 1024).toFixed(1)} KB`;
  return `${(size / (1024 * 1024)).toFixed(1)} MB`;
}

function normalizeModelId(modelId = "") {
  return String(modelId || "").trim().toLowerCase();
}

function isImageGenerationModel(modelId = config.value.model) {
  const normalized = normalizeModelId(modelId);
  return (
    normalized.startsWith("gpt-image") ||
    normalized.startsWith("chatgpt-image") ||
    normalized.startsWith("dall-e")
  );
}

function escapeHtml(value) {
  return String(value || "")
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#39;");
}

function mergeAssistantContent(currentText, nextText) {
  const current = String(currentText || "");
  const next = String(nextText || "");

  if (!next) return current;
  if (!current) return next;
  if (current === next) return current;
  if (next.startsWith(current)) return `${current}${next.slice(current.length)}`;
  if (current.startsWith(next)) return current;

  const maxOverlap = Math.min(current.length, next.length);
  for (let overlap = maxOverlap; overlap > 0; overlap -= 1) {
    if (current.slice(-overlap) === next.slice(0, overlap)) {
      return `${current}${next.slice(overlap)}`;
    }
  }

  return next;
}

function truncateTextByChars(text, maxChars) {
  const source = String(text || "");
  const limit = Number(maxChars || 0);
  if (!limit || source.length <= limit) return source;
  return `${source.slice(0, limit).trimEnd()}\n\n[Truncated]`;
}

function looksLikeCodeContent(text) {
  const source = String(text || "");
  if (!source) return false;
  return (
    source.includes("```") ||
    /(^|\n)(import |export |const |let |var |function |class |interface |type )/.test(source) ||
    /<\/?[a-z][\s\S]*>/i.test(source) ||
    /[{};]/.test(source)
  );
}

function messageNeedsCodeContext(message) {
  if (!message) return false;
  if (looksLikeCodeContent(message.content)) return true;
  return (message.attachments || []).some((attachment) => attachment?.textContent && looksLikeCodeContent(attachment.textContent));
}

function getHistoryCharLimit(message) {
  return messageNeedsCodeContext(message) ? MAX_CODE_HISTORY_MESSAGE_CHARS : MAX_HISTORY_MESSAGE_CHARS;
}

function sliceContextPath(path) {
  const messages = Array.isArray(path) ? path.filter((message) => message?.kind !== "error") : [];
  const maxContextMessages = messages.some((message) => messageNeedsCodeContext(message))
    ? MAX_CODE_CONTEXT_MESSAGES
    : MAX_CONTEXT_MESSAGES;
  if (messages.length <= maxContextMessages) return messages;

  let sliced = messages.slice(-maxContextMessages);
  const firstUserIndex = sliced.findIndex((message) => message?.role === "user");
  if (firstUserIndex > 0) {
    sliced = sliced.slice(firstUserIndex);
  }
  return sliced;
}

function getSessionTitleMessages(session) {
  return (getSessionCurrentPath(session) || [])
    .filter((message) => message?.role === "user" || message?.role === "assistant")
    .filter((message) => !message?.pending && message?.kind !== "error" && String(message?.content || "").trim())
    .slice(-4);
}

function buildTitlePromptPayload(session) {
  const snippets = getSessionTitleMessages(session)
    .map((message) => `${message.role === "user" ? "User" : "Assistant"}: ${truncateTextByChars(message.content, MAX_TITLE_CONTEXT_CHARS)}`)
    .join("\n\n");

  if (!snippets) return null;

  return {
    model: config.value.model,
    max_tokens: 24,
    messages: [
      {
        role: "system",
        content:
          locale.value === "zh"
            ? "请根据这段对话生成一个简短标题。要求：只输出标题本身，不要引号，不要句号，不超过12个汉字。"
            : "Generate a short chat title from this conversation. Return only the title, with no quotes or period, and keep it within 6 words."
      },
      {
        role: "user",
        content: snippets
      }
    ]
  };
}

function renderInlineMarkdown(text) {
  let html = escapeHtml(text);
  const htmlTokens = [];
  const stashHtml = (value) => {
    const token = `@@HTML_${htmlTokens.length}@@`;
    htmlTokens.push(value);
    return token;
  };

  html = html.replace(/`([^`]+)`/g, (_, code) => stashHtml(`<code class="inline-code">${code}</code>`));
  html = html.replace(/\[([^\]]+)\]\((https?:\/\/[^\s)]+)\)/g, (_, label, url) =>
    stashHtml(`<a href="${url}" target="_blank" rel="noreferrer">${label}</a>`)
  );
  html = html.replace(/\*\*([^*]+)\*\*/g, "<strong>$1</strong>");
  html = html.replace(/\*([^*]+)\*/g, "<em>$1</em>");
  html = html.replace(/(^|[\s(>])((?:https?:\/\/|www\.)[^\s<]+)/g, (_, prefix, rawUrl) => {
    let linkText = rawUrl;
    let trailing = "";

    while (/[),.!?;:]$/.test(linkText)) {
      trailing = `${linkText.slice(-1)}${trailing}`;
      linkText = linkText.slice(0, -1);
    }

    if (!linkText) return `${prefix}${rawUrl}`;

    const href = linkText.startsWith("www.") ? `https://${linkText}` : linkText;
    return `${prefix}${stashHtml(`<a href="${href}" target="_blank" rel="noreferrer">${linkText}</a>`)}${trailing}`;
  });
  html = html.replace(/\r?\n/g, "<br />");
  html = html.replace(/@@HTML_(\d+)@@/g, (_, index) => htmlTokens[Number(index)] || "");
  return html;
}

function renderMarkdownText(text) {
  const lines = String(text || "")
    .replace(/<br\s*\/?>/gi, "\n")
    .replace(/\r\n?/g, "\n")
    .split("\n");
  const html = [];
  let listType = "";
  let quoteLines = [];
  let paragraphLines = [];

  const flushParagraph = () => {
    if (!paragraphLines.length) return;
    html.push(`<p>${renderInlineMarkdown(paragraphLines.join("\n"))}</p>`);
    paragraphLines = [];
  };

  const flushQuote = () => {
    if (!quoteLines.length) return;
    html.push(`<blockquote>${renderInlineMarkdown(quoteLines.join("\n"))}</blockquote>`);
    quoteLines = [];
  };

  const flushList = () => {
    if (!listType) return;
    html.push(`</${listType}>`);
    listType = "";
  };

  for (const rawLine of lines) {
    const line = rawLine.trimEnd();
    const trimmed = line.trim();

    if (!trimmed) {
      flushParagraph();
      flushQuote();
      flushList();
      continue;
    }

    const headingMatch = trimmed.match(/^(#{1,6})\s+(.+)$/);
    if (headingMatch) {
      flushParagraph();
      flushQuote();
      flushList();
      const level = headingMatch[1].length;
      html.push(`<h${level}>${renderInlineMarkdown(headingMatch[2])}</h${level}>`);
      continue;
    }

    const quoteMatch = trimmed.match(/^>\s?(.*)$/);
    if (quoteMatch) {
      flushParagraph();
      flushList();
      quoteLines.push(quoteMatch[1]);
      continue;
    }

    const unorderedMatch = trimmed.match(/^[-*+]\s+(.+)$/);
    if (unorderedMatch) {
      flushParagraph();
      flushQuote();
      if (listType !== "ul") {
        flushList();
        listType = "ul";
        html.push("<ul>");
      }
      html.push(`<li>${renderInlineMarkdown(unorderedMatch[1])}</li>`);
      continue;
    }

    const orderedMatch = trimmed.match(/^\d+\.\s+(.+)$/);
    if (orderedMatch) {
      flushParagraph();
      flushQuote();
      if (listType !== "ol") {
        flushList();
        listType = "ol";
        html.push("<ol>");
      }
      html.push(`<li>${renderInlineMarkdown(orderedMatch[1])}</li>`);
      continue;
    }

    flushQuote();
    flushList();
    paragraphLines.push(trimmed);
  }

  flushParagraph();
  flushQuote();
  flushList();

  return html.join("");
}

function parseMessageContent(content) {
  const source = String(content || "");
  if (!source) return [];

  const blocks = [];
  const fenceRegex = /```([\w-]+)?\n([\s\S]*?)```/g;
  let lastIndex = 0;
  let match;
  let index = 0;

  while ((match = fenceRegex.exec(source)) !== null) {
    const [fullMatch, language = "", code = ""] = match;
    const textBefore = source.slice(lastIndex, match.index).trim();
    if (textBefore) {
      blocks.push({
        type: "markdown",
        content: textBefore,
        html: renderMarkdownText(textBefore),
        index: index++
      });
    }

    blocks.push({
      type: "code",
      language: language.trim(),
      content: code.replace(/\n$/, ""),
      index: index++
    });

    lastIndex = match.index + fullMatch.length;
  }

  const textAfter = source.slice(lastIndex).trim();
  if (textAfter) {
    blocks.push({
      type: "markdown",
      content: textAfter,
      html: renderMarkdownText(textAfter),
      index: index++
    });
  }

  if (!blocks.length) {
    blocks.push({
      type: "markdown",
      content: source,
      html: renderMarkdownText(source),
      index: 0
    });
  }

  return blocks;
}

function getParsedMessageBlocks(content) {
  const source = String(content || "");
  if (!source) return [];
  if (parsedMessageCache.has(source)) {
    return parsedMessageCache.get(source);
  }

  const blocks = parseMessageContent(source);
  parsedMessageCache.set(source, blocks);
  if (parsedMessageCache.size > 140) {
    const oldestKey = parsedMessageCache.keys().next().value;
    if (oldestKey) parsedMessageCache.delete(oldestKey);
  }
  return blocks;
}

function normalizeStreamingMessageContent(content) {
  const source = String(content || "");
  if (!source.includes("```")) return source;

  const fenceCount = (source.match(/```/g) || []).length;
  if (fenceCount % 2 === 0) return source;

  if (/```[\w-]*\s*$/.test(source) && !source.slice(source.lastIndexOf("```")).includes("\n")) {
    return `${source}\n\`\`\``;
  }

  return `${source}\n\`\`\``;
}

function getStreamingMessageHtml(content) {
  const source = String(content || "");
  if (!source) return "";
  if (source === lastStreamingMessageSource) {
    return lastStreamingMessageHtml;
  }

  const normalized = normalizeStreamingMessageContent(source);
  const blocks = parseMessageContent(normalized);
  const html = [];

  for (const block of blocks) {
    if (block.type === "markdown") {
      html.push(`<div class="message-markdown">${block.html}</div>`);
      continue;
    }

    html.push(
      `<div class="message-code-block is-streaming">` +
        `<div class="message-code-head">` +
          `<span class="message-code-lang">${escapeHtml(block.language || "text")}</span>` +
        `</div>` +
        `<pre class="message-code-pre"><code>${escapeHtml(block.content)}</code></pre>` +
      `</div>`
    );
  }

  lastStreamingMessageSource = source;
  lastStreamingMessageHtml = html.join("");
  return lastStreamingMessageHtml;
}


async function copyText(text) {
  try {
    await navigator.clipboard.writeText(String(text || ""));
    ElMessage.success(t("copySuccess"));
  } catch {
    ElMessage.error(t("copyFailed"));
  }
}

function copyMessageContent(message) {
  const content = String(message.content || "").trim();
  copyText(content);
}

function isPendingAssistantMessage(message) {
  return message?.role === "assistant" && !!message?.pending && !String(message?.content || "").trim();
}

function getPendingStatusLabel(message) {
  if (String(message?.operation || "").startsWith("image")) {
    return t("assistantGeneratingImage");
  }
  return t("assistantThinking");
}

function resolveImageRequestMode(message) {
  return getImageAttachments(message).length > 0 ? "edit" : "generate";
}

function formatRequestFailureMessage(error, options = {}) {
  const { imageMode = false } = options;
  const baseMessage = imageMode ? t("imageRequestFailed") : t("requestFailed");
  const detail = String(error?.message || "").trim();

  if (!detail) return baseMessage;
  if (detail === t("imagePromptRequired")) return detail;
  return baseMessage;
}

function isAbortError(error) {
  return error?.name === "AbortError";
}

function findPendingAssistantIndex(session) {
  if (!session?.messages?.length) return -1;
  return session.messages.findIndex(
    (message) => message?.id === session.currentMessageId && message?.role === "assistant" && message?.pending
  );
}

function hasPendingResponses() {
  return sessions.value.some((session) => findPendingAssistantIndex(session) !== -1);
}

function syncSendingState() {
  sending.value = hasPendingResponses();
}

function resetTransientRequestState(options = {}) {
  const { resetChatApiMode = false } = options;

  resetProxyAvailability();
  clearPendingResponseTimer();
  pendingResponseRecovery = false;

  for (const session of sessions.value) {
    session.lastResponseId = "";
  }

  if (resetChatApiMode) {
    config.value.chatApiMode = "auto";
  }
}

function clearPendingResponseTimer() {
  if (typeof window === "undefined" || pendingResponseTimer === null) return;
  window.clearTimeout(pendingResponseTimer);
  pendingResponseTimer = null;
}

function schedulePendingResponseRecovery(delay = RESPONSE_POLL_INTERVAL_MS) {
  if (typeof window === "undefined" || pendingResponseTimer !== null) return;
  pendingResponseTimer = window.setTimeout(() => {
    pendingResponseTimer = null;
    recoverPendingResponses();
  }, delay);
}

async function fetchStoredResponse(responseId) {
  const response = await proxyFetch(buildResponseEndpoint(responseId), {
    method: "GET",
    headers: {
      Authorization: `Bearer ${config.value.apiKey}`
    },
    proxyKind: "responses"
  });

  if (!response.ok) {
    const errorText = await response.text().catch(() => "");
    throw new Error(formatProxyError(response.status, errorText));
  }

  return response.json();
}

async function cancelStoredResponse(responseId) {
  const response = await proxyFetch(buildResponseCancelEndpoint(responseId), {
    method: "POST",
    headers: {
      Authorization: `Bearer ${config.value.apiKey}`
    },
    proxyKind: "responses"
  });

  if (!response.ok) {
    const errorText = await response.text().catch(() => "");
    throw new Error(formatProxyError(response.status, errorText));
  }
}

function extractResponseText(json) {
  if (typeof json?.output_text === "string" && json.output_text.trim()) {
    return json.output_text;
  }

  const chunks = [];
  const outputItems = Array.isArray(json?.output)
    ? json.output
    : Array.isArray(json?.response?.output)
      ? json.response.output
      : [];

  for (const item of outputItems) {
    for (const contentItem of item?.content || []) {
      if (typeof contentItem?.text === "string" && contentItem.text) {
        chunks.push(contentItem.text);
        continue;
      }
      if (typeof contentItem?.text?.value === "string" && contentItem.text.value) {
        chunks.push(contentItem.text.value);
      }
    }
  }

  if (chunks.length) return chunks.join("");
  return json?.choices?.[0]?.message?.content || "";
}

function isTerminalResponseStatus(status) {
  return ["completed", "failed", "cancelled", "incomplete"].includes(String(status || "").toLowerCase());
}

async function syncSessionTitle(session) {
  if (!session?.id || session?.titleSource !== "auto" || !config.value.apiKey) return;
  if (titleSyncingSessionIds.has(session.id)) return;

  const titleMessages = getSessionTitleMessages(session);
  const hasAssistantReply = titleMessages.some((message) => message.role === "assistant");
  if (!hasAssistantReply) return;

  titleSyncingSessionIds.add(session.id);
  try {
    const nextTitle = await requestSessionTitle(session);
    if (!nextTitle || session.titleSource === "manual") return;
    session.title = nextTitle;
    session.titleSource = "ai";
    session.updatedAt = now();
    await saveAll({ lazy: true });
  } catch {} finally {
    titleSyncingSessionIds.delete(session.id);
  }
}

async function recoverPendingResponses() {
  if (!supportsBackgroundResponses()) {
    let changed = false;
    for (const session of sessions.value) {
      const assistantIndex = findPendingAssistantIndex(session);
      if (assistantIndex === -1) continue;
      session.messages[assistantIndex].pending = false;
      changed = true;
    }
    syncSendingState();
    if (changed) await saveAll({ lazy: true });
    return;
  }

  if (pendingResponseRecovery || !config.value.apiKey) return;
  if (typeof navigator !== "undefined" && navigator.onLine === false) return;

  pendingResponseRecovery = true;
  let shouldPollAgain = false;

  try {
    for (const session of sessions.value) {
      const assistantIndex = findPendingAssistantIndex(session);
      if (assistantIndex === -1) continue;
      if (!session.lastResponseId) {
        shouldPollAgain = true;
        continue;
      }

      const assistantMessage = session.messages[assistantIndex];
      try {
        const responseJson = await fetchStoredResponse(session.lastResponseId);
        const responseText = extractResponseText(responseJson);
        const status = String(responseJson?.status || "").toLowerCase();
        let changed = false;

        if (responseText) {
          const mergedContent = mergeAssistantContent(assistantMessage.content, responseText);
          if (mergedContent !== assistantMessage.content) {
            assistantMessage.content = mergedContent;
            changed = true;
          }
        }

        if (isTerminalResponseStatus(status)) {
          assistantMessage.pending = false;
          if (!String(assistantMessage.content || "").trim()) {
            assistantMessage.content =
              status === "failed" || status === "cancelled" ? t("requestFailed") : t("noContent");
          }
          assistantMessage.kind =
            status === "failed" || status === "cancelled"
              ? String(assistantMessage.content || "").trim()
                ? "normal"
                : "error"
              : "normal";
          changed = true;
        } else {
          shouldPollAgain = true;
        }

        if (changed) {
          session.updatedAt = now();
          await saveAll({ lazy: true });
        }
        if (isTerminalResponseStatus(status)) {
          void syncSessionTitle(session);
        }
      } catch {
        shouldPollAgain = true;
      }
    }
  } finally {
    pendingResponseRecovery = false;
    syncSendingState();
    if (hasPendingResponses() && shouldPollAgain) {
      schedulePendingResponseRecovery();
    }
  }
}

async function stopGenerating(options = {}) {
  const { silent = false } = options;
  const session = currentSession.value;
  const assistantIndex = findPendingAssistantIndex(session);
  const assistantMessage = assistantIndex >= 0 ? session.messages[assistantIndex] : null;
  const responseId = session?.lastResponseId || "";

  const controller = activeRequestController;
  activeRequestController = null;
  if (controller) controller.abort();

  if (assistantMessage) {
    assistantMessage.pending = false;
    if (!String(assistantMessage.content || "").trim()) {
      assistantMessage.content = t("responseStopped");
      assistantMessage.kind = "normal";
    }
  }

  if (session) {
    session.lastResponseId = "";
  }

  clearPendingResponseTimer();

  if (responseId && supportsBackgroundResponses()) {
    try {
      await cancelStoredResponse(responseId);
    } catch {}
  }

  syncSendingState();
  await saveAll({ lazy: true });
  if (!silent) ElMessage.info(t("responseStoppedNotice"));
}

function getMimeCategory(type = "", name = "") {
  if (isImageMimeType(type) || inferMimeTypeFromName(name).startsWith("image/")) return "IMG";
  if (type.includes("pdf") || /\.pdf$/i.test(name)) return "PDF";
  if (type.startsWith("text/")) return "TXT";
  if (/(json|javascript|typescript|xml|yaml)/i.test(type) || /\.(json|md|txt|js|ts|tsx|jsx|css|html|xml|yml|yaml|csv)$/i.test(name)) {
    return "TXT";
  }
  return "FILE";
}

function isImageMimeType(mimeType = "") {
  return String(mimeType || "").trim().toLowerCase().startsWith("image/");
}

function inferMimeTypeFromName(name = "") {
  const filename = String(name || "").trim().toLowerCase();
  if (!filename) return "";
  if (/\.avif$/i.test(filename)) return "image/avif";
  if (/\.bmp$/i.test(filename)) return "image/bmp";
  if (/\.gif$/i.test(filename)) return "image/gif";
  if (/\.heic$/i.test(filename)) return "image/heic";
  if (/\.heif$/i.test(filename)) return "image/heif";
  if (/\.ico$/i.test(filename)) return "image/x-icon";
  if (/\.jpe?g$/i.test(filename)) return "image/jpeg";
  if (/\.png$/i.test(filename)) return "image/png";
  if (/\.svg$/i.test(filename)) return "image/svg+xml";
  if (/\.webp$/i.test(filename)) return "image/webp";
  return "";
}

function normalizeDataUrlMimeType(dataUrl = "", mimeType = "") {
  const source = String(dataUrl || "");
  const normalizedMimeType = String(mimeType || "").trim().toLowerCase();
  if (!source.startsWith("data:") || !normalizedMimeType) return source;

  const commaIndex = source.indexOf(",");
  if (commaIndex === -1) return source;

  const metadata = source.slice(5, commaIndex);
  const payload = source.slice(commaIndex + 1);
  const isBase64 = /;base64/i.test(metadata);
  return `data:${normalizedMimeType}${isBase64 ? ";base64" : ""},${payload}`;
}

function isTextAttachment(file) {
  const type = file.type || "";
  return (
    type.startsWith("text/") ||
    /(json|javascript|typescript|xml|yaml)/i.test(type) ||
    /\.(txt|md|json|csv|js|ts|tsx|jsx|css|html|xml|yml|yaml)$/i.test(file.name || "")
  );
}

function readFileAsDataUrl(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result || ""));
    reader.onerror = () => reject(reader.error || new Error("Failed to read file."));
    reader.readAsDataURL(file);
  });
}

function readFileAsText(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result || ""));
    reader.onerror = () => reject(reader.error || new Error("Failed to read text."));
    reader.readAsText(file);
  });
}

function canvasToBlob(canvas, type, quality) {
  return new Promise((resolve, reject) => {
    canvas.toBlob((blob) => {
      if (blob) {
        resolve(blob);
        return;
      }
      reject(new Error("Failed to export image."));
    }, type, quality);
  });
}

function loadImageElement(src) {
  return new Promise((resolve, reject) => {
    const image = new Image();
    image.decoding = "async";
    image.onload = () => resolve(image);
    image.onerror = () => reject(new Error("Failed to load image."));
    image.src = src;
  });
}

function getFileExtensionForMimeType(mimeType = "") {
  if (mimeType === "image/jpeg") return "jpg";
  if (mimeType === "image/svg+xml") return "svg";
  return mimeType.split("/")[1] || "";
}

function renameFileForMimeType(name = "", mimeType = "") {
  const trimmedName = String(name || "").trim();
  const extension = getFileExtensionForMimeType(mimeType);
  if (!extension) return trimmedName || `image-${Date.now()}`;
  const baseName = trimmedName.replace(/\.[^.]+$/u, "") || `image-${Date.now()}`;
  return `${baseName}.${extension}`;
}

function isCompressibleImageMimeType(mimeType = "") {
  return mimeType.startsWith("image/") && mimeType !== "image/gif" && mimeType !== "image/svg+xml";
}

function canvasHasTransparency(context, width, height) {
  try {
    const { data } = context.getImageData(0, 0, width, height);
    for (let index = 3; index < data.length; index += 4) {
      if (data[index] < 255) return true;
    }
  } catch {
    return false;
  }
  return false;
}

async function optimizeImageFile(file) {
  if (!(file instanceof File) || !isCompressibleImageMimeType(file.type || "")) {
    return file;
  }

  let objectUrl = "";
  try {
    objectUrl = URL.createObjectURL(file);
    const image = await loadImageElement(objectUrl);
    const sourceWidth = image.naturalWidth || image.width || 0;
    const sourceHeight = image.naturalHeight || image.height || 0;

    if (!sourceWidth || !sourceHeight) {
      return file;
    }

    const width = sourceWidth;
    const height = sourceHeight;
    let bestBlob = null;
    let bestType = file.type || "image/jpeg";

    const canvas = document.createElement("canvas");
    canvas.width = width;
    canvas.height = height;
    const context = canvas.getContext("2d", { alpha: true });
    if (!context) return file;

    context.imageSmoothingEnabled = true;
    context.imageSmoothingQuality = "high";
    context.clearRect(0, 0, width, height);
    context.drawImage(image, 0, 0, width, height);

    const hasTransparency = canvasHasTransparency(context, width, height);
    const candidates = hasTransparency
      ? [
          { type: "image/webp", quality: 0.92 },
          { type: "image/webp", quality: 0.86 },
          { type: "image/webp", quality: 0.8 },
          { type: "image/webp", quality: 0.72 },
          { type: "image/webp", quality: 0.64 },
          { type: "image/png" }
        ]
      : [
          { type: "image/webp", quality: 0.9 },
          { type: "image/webp", quality: 0.82 },
          { type: "image/webp", quality: 0.74 },
          { type: "image/webp", quality: 0.66 },
          { type: "image/webp", quality: 0.58 },
          { type: "image/jpeg", quality: 0.9 },
          { type: "image/jpeg", quality: 0.82 },
          { type: "image/jpeg", quality: 0.74 },
          { type: "image/jpeg", quality: 0.66 },
          { type: "image/jpeg", quality: 0.58 },
          { type: "image/jpeg", quality: 0.5 }
        ];

    for (const candidate of candidates) {
      const blob = await canvasToBlob(canvas, candidate.type, candidate.quality);
      if (!bestBlob || blob.size < bestBlob.size) {
        bestBlob = blob;
        bestType = candidate.type;
      }
      if (blob.size <= IMAGE_SEND_TARGET_BYTES) {
        return new File([blob], renameFileForMimeType(file.name, candidate.type), {
          type: candidate.type
        });
      }
    }

    if (bestBlob && bestBlob.size < file.size) {
      return new File([bestBlob], renameFileForMimeType(file.name, bestType), {
        type: bestType
      });
    }
  } catch (error) {
    reportInternalError("attachment.image.optimize", error, { fileName: file?.name || "" });
  } finally {
    if (objectUrl) URL.revokeObjectURL(objectUrl);
  }

  return file;
}

async function createAttachmentFromFile(file) {
  if (file.size > MAX_ATTACHMENT_SIZE) {
    throw new Error(t("attachmentTooLarge"));
  }

  const explicitMimeType = String(file.type || "").trim().toLowerCase();
  const inferredMimeType = inferMimeTypeFromName(file.name);
  const mimeType = explicitMimeType || inferredMimeType || "application/octet-stream";
  const dataUrl = await readFileAsDataUrl(file);
  const normalizedDataUrl = isImageMimeType(mimeType) ? normalizeDataUrlMimeType(dataUrl, mimeType) : dataUrl;
  const mimeCategory = getMimeCategory(mimeType, file.name);
  const attachment = {
    id: uid(),
    name: file.name,
    size: file.size,
    mimeType,
    mimeCategory
  };

  if (isImageMimeType(mimeType)) {
    return { ...attachment, kind: "image", dataUrl: normalizedDataUrl };
  }

  const fileData = dataUrl.includes(",") ? dataUrl.split(",")[1] : "";
  if (isTextAttachment(file)) {
    const textContent = await readFileAsText(file);
    return { ...attachment, kind: "file", textContent, fileData };
  }

  return { ...attachment, kind: "file", fileData };
}

function openFilePicker() {
  fileInput.value?.click();
}

async function addPendingFiles(files) {
  if (!files.length) return;

  for (const file of files) {
    try {
      const attachment = await createAttachmentFromFile(file);
      pendingAttachments.value.push(attachment);
    } catch (error) {
      reportInternalError("attachment", error, { fileName: file?.name || "" });
      ElMessage.error(t("attachmentReadFailed"));
    }
  }

  scrollBottom();
}

async function handleFileChange(event) {
  const files = Array.from(event.target.files || []);
  event.target.value = "";
  await addPendingFiles(files);
}

async function onComposerPaste(event) {
  const clipboardItems = Array.from(event.clipboardData?.items || []);
  const files = clipboardItems
    .filter((item) => item.kind === "file")
    .map((item) => item.getAsFile())
    .filter(Boolean);

  if (!files.length) return;

  event.preventDefault();
  await addPendingFiles(files);
}

function removePendingAttachment(attachmentId) {
  pendingAttachments.value = pendingAttachments.value.filter((item) => item.id !== attachmentId);
}

function useImageAsReference(attachment) {
  if (attachment?.kind !== "image" || !attachment?.dataUrl) return;
  const exists = pendingAttachments.value.some(
    (item) => item?.kind === "image" && item?.dataUrl === attachment.dataUrl
  );
  if (!exists) {
    pendingAttachments.value.push({
      ...attachment,
      id: uid()
    });
  }
  scrollBottom();
}

async function downloadAttachmentImage(attachment) {
  if (attachment?.kind !== "image" || !attachment?.dataUrl) return;

  const filename = String(attachment.name || "").trim() || `image-${Date.now()}.png`;
  const source = String(attachment.dataUrl || "").trim();
  let objectUrl = "";

  try {
    if (/^(data:|blob:)/i.test(source)) {
      triggerImageDownload(source, filename);
      return;
    }

    const response = await fetch(source);
    if (!response.ok) {
      throw new Error(`HTTP ${response.status}`);
    }

    const blob = await response.blob();
    objectUrl = URL.createObjectURL(blob);
    triggerImageDownload(objectUrl, filename);
  } catch (error) {
    reportInternalError("attachment.download", error, {
      source,
      filename
    });
    window.open(source, "_blank", "noopener,noreferrer");
  } finally {
    if (objectUrl) {
      window.setTimeout(() => URL.revokeObjectURL(objectUrl), 1000);
    }
  }
}

function triggerImageDownload(url, filename) {
  const link = document.createElement("a");
  link.href = url;
  link.download = filename;
  link.rel = "noopener";
  document.body.append(link);
  link.click();
  link.remove();
}

function openAttachmentPreview(attachment) {
  if (attachment?.kind !== "image" || !attachment?.dataUrl) return;
  previewAttachment.value = attachment;
  previewOpen.value = true;
}

function findSessionMessage(session, messageId) {
  return session?.messages?.find((message) => message.id === messageId) || null;
}

function collectDescendantIds(session, rootId) {
  const ids = new Set();
  const stack = [...(findSessionMessage(session, rootId)?.childrenIds || [])];

  while (stack.length) {
    const currentId = stack.pop();
    if (!currentId || ids.has(currentId)) continue;
    ids.add(currentId);
    const current = findSessionMessage(session, currentId);
    for (const childId of current?.childrenIds || []) {
      stack.push(childId);
    }
  }

  return ids;
}

function pruneMessageDescendants(session, messageId) {
  const target = findSessionMessage(session, messageId);
  if (!target) return null;

  const descendantIds = collectDescendantIds(session, messageId);
  if (descendantIds.size) {
    session.messages = session.messages.filter((message) => !descendantIds.has(message.id));
    for (const message of session.messages) {
      message.childrenIds = (message.childrenIds || []).filter((childId) => !descendantIds.has(childId));
    }
  }

  target.childrenIds = [];
  session.currentMessageId = target.id;
  session.lastResponseId = "";
  session.updatedAt = now();
  return target;
}

function startEditMessage(message) {
  editingMessageId.value = message.id;
  editingMessageDraft.value = message.content || "";
  editingMessageAttachments.value = (message.attachments || []).map((attachment) => ({ ...attachment }));
}

function cancelEditMessage() {
  editingMessageId.value = "";
  editingMessageDraft.value = "";
  editingMessageAttachments.value = [];
}

function removeEditingAttachment(attachmentId) {
  editingMessageAttachments.value = editingMessageAttachments.value.filter((item) => item.id !== attachmentId);
}

async function generateAssistantReply(session, userMessage) {
  const imageRequestMode = isImageGenerationModel() ? resolveImageRequestMode(userMessage) : "";
  const assistantMessage = createMessage("assistant", "", {
    parentId: userMessage.id,
    pending: true,
    operation: isImageGenerationModel() ? `image-${imageRequestMode}` : "chat"
  });

  userMessage.childrenIds = [...(userMessage.childrenIds || []), assistantMessage.id];
  session.messages.push(assistantMessage);
  session.currentMessageId = assistantMessage.id;
  session.apiMode = assistantMessage.operation.startsWith("image") ? "images" : session.apiMode;
  session.lastResponseId = "";
  session.updatedAt = now();

  const assistantIndex = session.messages.findIndex((message) => message.id === assistantMessage.id);
  const controller = new AbortController();
  activeRequestController = controller;
  syncSendingState();
  await saveAll({ lazy: true });
  scrollBottom();

  try {
    if (isImageGenerationModel()) {
      const imageResult = await requestImageGeneration(session, userMessage, controller.signal);
      session.apiMode = "images";
      session.lastResponseId = "";
      const assistantReply = session.messages[assistantIndex];
      if (assistantReply) {
        assistantReply.pending = false;
        assistantReply.attachments = imageResult.attachments;
        assistantReply.content =
          imageResult.attachments.length > 0
            ? imageResult.revisedPrompt
            : t("emptyImageResponse");
        assistantReply.kind = imageResult.attachments.length > 0 ? "normal" : "error";
      }
      scrollBottom();
      return;
    }

    const { response, apiMode } = await requestResponse(await buildRequestBody(), controller.signal);
    session.apiMode = apiMode;
    await consumeAssistantResponse(response, session, assistantIndex, apiMode);
  } catch (error) {
    const assistantReply = session.messages[assistantIndex];
    if (isAbortError(error)) {
      if (assistantReply) {
        assistantReply.pending = false;
        if (!String(assistantReply.content || "").trim()) {
          assistantReply.content = t("responseStopped");
        }
      }
    } else if (assistantReply) {
      if (supportsBackgroundResponses() && assistantReply.pending && session.lastResponseId) {
        schedulePendingResponseRecovery(0);
      } else {
        const imageMode = isImageGenerationModel();
        const errorMessage = formatRequestFailureMessage(error, { imageMode });
        reportInternalError(imageMode ? "images.request" : "chat.request", error, {
          sessionId: session?.id || "",
          model: config.value.model,
          imagePayload: error?.imagePayload || null
        });
        assistantReply.pending = false;
        assistantReply.attachments = [];
        assistantReply.content = errorMessage;
        assistantReply.kind = "error";
        ElMessage.error(errorMessage);
      }
    }
  } finally {
    if (activeRequestController === controller) {
      activeRequestController = null;
    }
    session.updatedAt = now();
    syncSendingState();
    await saveAll({ lazy: true });
    if (assistantMessage.operation.startsWith("image")) {
      refreshAuthUser().catch(() => {});
    }
  }
}

async function resendUserMessage(messageId) {
  if (sending.value) return;
  const session = currentSession.value;
  const userMessage = pruneMessageDescendants(session, messageId);
  if (!userMessage || userMessage.role !== "user") return;
  cancelEditMessage();
  await generateAssistantReply(session, userMessage);
}

async function saveEditedMessage(messageId) {
  if (sending.value) return;
  const session = currentSession.value;
  const userMessage = findSessionMessage(session, messageId);
  if (!userMessage || userMessage.role !== "user") return;

  const nextContent = editingMessageDraft.value.trim();
  const nextAttachments = editingMessageAttachments.value.map((attachment) => ({ ...attachment }));
  if (!nextContent && !nextAttachments.length) {
    ElMessage.warning(t("emptyMessage"));
    return;
  }

  userMessage.content = nextContent;
  userMessage.attachments = nextAttachments;
  delete userMessage.optimizedImagePrompt;
  userMessage.timestamp = now();
  if (userMessage.parentId === null) {
    session.title = inferTitle(nextContent || nextAttachments[0]?.name || "");
  }

  cancelEditMessage();
  pruneMessageDescendants(session, messageId);
  await generateAssistantReply(session, userMessage);
}

async function regenerateAssistantMessage(messageId) {
  if (sending.value) return;
  const session = currentSession.value;
  const assistantMessage = findSessionMessage(session, messageId);
  const userMessage = assistantMessage ? findSessionMessage(session, assistantMessage.parentId) : null;
  if (!assistantMessage || !userMessage) return;
  pruneMessageDescendants(session, userMessage.id);
  await generateAssistantReply(session, userMessage);
}

function createSession(seedTitle) {
  const session = {
    id: uid(),
    title: seedTitle || t("newSession"),
    titleSource: "auto",
    messages: [],
    updatedAt: now(),
    lastResponseId: "",
    apiMode: "responses",
    currentMessageId: ""
  };

  sessions.value.unshift(session);
  currentSessionId.value = session.id;
  if (isMobileViewport()) showMobileSidebar.value = false;
  saveAll({ lazy: true });
  nextTick(() => {
    updateSessionListMetrics();
    scrollSessionIntoView(session.id, "start");
  });
  return session;
}

async function handleCreateSession() {
  if (sending.value) {
    await stopGenerating({ silent: true });
  }
  createSession();
}

function openHistoryPanel() {
  if (!isMobileViewport()) return;
  showMobileSidebar.value = true;
  nextTick(() => updateSessionListMetrics());
}

async function handleSelectSession(sessionId) {
  if (!sessionId || sessionId === currentSessionId.value) return;
  if (sending.value) {
    await stopGenerating({ silent: true });
  }
  selectSession(sessionId);
}

function selectSession(sessionId) {
  currentSessionId.value = sessionId;
  if (isMobileViewport()) showMobileSidebar.value = false;
  saveAll({ lazy: true });
  scrollBottom();
  nextTick(() => scrollSessionIntoView(sessionId));
}

function startRename(sessionId) {
  editingSessionId.value = sessionId;
  nextTick(() => {
    const input = document.querySelector(".session-card.editing .el-input__inner");
    if (input) input.focus();
  });
}

function finishRename(event, sessionId) {
  const session = sessions.value.find((item) => item.id === sessionId);
  if (!session) return;

  const value = String(event.target.value || "").trim();
  session.title = value || session.title || t("newSession");
  session.titleSource = "manual";
  editingSessionId.value = "";
  saveAll({ lazy: true });
}

function deleteSession(sessionId) {
  const nextSessions = sessions.value.filter((item) => item.id !== sessionId);
  sessions.value = nextSessions;

  if (!nextSessions.length) {
    createSession();
    return;
  }

  if (currentSessionId.value === sessionId) {
    currentSessionId.value = nextSessions[0].id;
  }

  saveAll({ lazy: true });
  nextTick(() => {
    updateSessionListMetrics();
    scrollSessionIntoView(currentSessionId.value);
  });
}

function updateSessionListMetrics() {
  if (!sessionListRef.value) return;
  sessionListViewportHeight.value = sessionListRef.value.clientHeight || 0;
}

function handleSessionListScroll(event) {
  sessionListScrollTop.value = event.target.scrollTop || 0;
}

function scrollSessionIntoView(sessionId, block = "nearest") {
  if (!sessionListRef.value || !sessionId) return;
  const index = sessions.value.findIndex((session) => session.id === sessionId);
  if (index === -1) return;

  const itemHeight = sessionListItemHeight.value;
  const itemTop = sessionListTopInset.value + index * itemHeight;
  const itemBottom = itemTop + itemHeight;
  const viewportTop = sessionListRef.value.scrollTop;
  const viewportBottom = viewportTop + (sessionListRef.value.clientHeight || itemHeight);

  if (block === "start") {
    sessionListRef.value.scrollTop = itemTop;
    sessionListScrollTop.value = itemTop;
    return;
  }

  if (itemTop < viewportTop) {
    sessionListRef.value.scrollTop = itemTop;
    sessionListScrollTop.value = itemTop;
    return;
  }

  if (itemBottom > viewportBottom) {
    const nextTop = Math.max(itemBottom - (sessionListRef.value.clientHeight || itemHeight), 0);
    sessionListRef.value.scrollTop = nextTop;
    sessionListScrollTop.value = nextTop;
  }
}

function openDatabase() {
  return new Promise((resolve, reject) => {
    const request = indexedDB.open(DB_NAME, DB_VERSION);

    request.onupgradeneeded = () => {
      const db = request.result;
      if (!db.objectStoreNames.contains(STORE_NAME)) {
        db.createObjectStore(STORE_NAME);
      }
    };

    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error);
  });
}

async function idbGet(key) {
  const db = await openDatabase();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORE_NAME, "readonly");
    const store = tx.objectStore(STORE_NAME);
    const request = store.get(key);
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error);
  });
}

async function idbSet(key, value) {
  const db = await openDatabase();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORE_NAME, "readwrite");
    const store = tx.objectStore(STORE_NAME);
    const request = store.put(value, key);
    request.onsuccess = () => resolve();
    request.onerror = () => reject(request.error);
  });
}

async function persistentGet(key) {
  try {
    return await idbGet(key);
  } catch {
    return localStorageGet(key);
  }
}

async function persistentSet(key, value) {
  const plain = toPlain(value);
  try {
    await idbSet(key, plain);
  } catch {}
  localStorageSet(key, plain);
}

async function syncS3Now(options = {}) {
  const { silent = false } = options;
  if (!isS3Ready.value) {
    if (!silent) ElMessage.warning(t("s3Incomplete"));
    return false;
  }

  if (!isS3Primed()) {
    await loadSessionsFromS3({ silent: true });
    if (!isS3Primed()) return false;
  }

  s3Syncing.value = true;
  try {
    await putS3Json(config.value.s3, buildRemoteStateSnapshot());
    markS3Primed();
    setS3Status("success", t("s3SyncSuccess"));
    if (!silent) ElMessage.success(t("s3SyncSuccess"));
    return true;
  } catch (error) {
    reportInternalError("s3.sync", error, {
      bucket: config.value.s3?.bucket || "",
      endpoint: config.value.s3?.endpoint || ""
    });
    const message = t("s3SyncFailed");
    setS3Status("error", message);
    if (!silent) ElMessage.error(message);
    return false;
  } finally {
    s3Syncing.value = false;
  }
}

async function loadSessionsFromS3(options = {}) {
  const { silent = false } = options;
  if (!isS3Ready.value) {
    if (!silent) ElMessage.warning(t("s3Incomplete"));
    return false;
  }

  s3LoadingRemote.value = true;
  try {
    const remoteState = await fetchS3Json(config.value.s3);
    if (!remoteState) {
      markS3Primed();
      setS3Status("info", t("s3EmptyRemote"));
      if (!silent) ElMessage.info(t("s3EmptyRemote"));
      return false;
    }

    if (!applyRemoteState(remoteState)) {
      markS3Primed();
      setS3Status("info", t("s3EmptyRemote"));
      if (!silent) ElMessage.info(t("s3EmptyRemote"));
      return false;
    }

    markS3Primed();
    await Promise.all([
      persistentSet(CFG_KEY, config.value),
      persistentSet(CHAT_KEY, buildChatStateSnapshot()),
      persistentSet(LOCALE_KEY, locale.value)
    ]);
    setS3Status("success", t("s3PullSuccess"));
    scrollBottom();
    if (!silent) ElMessage.success(t("s3PullSuccess"));
    return true;
  } catch (error) {
    reportInternalError("s3.load", error, {
      bucket: config.value.s3?.bucket || "",
      endpoint: config.value.s3?.endpoint || ""
    });
    const message = t("s3PullFailed");
    setS3Status("error", message);
    if (!silent) ElMessage.error(message);
    return false;
  } finally {
    s3LoadingRemote.value = false;
  }
}

async function loadState() {
  try {
    const loadedServerState = await loadServerState();
    if (loadedServerState) return;
  } catch (error) {
    ElMessage.error(error.message || "服务端会话加载失败");
  }

  createSession();
}

function clearScheduledSave() {
  if (typeof window === "undefined") return;
  if (saveTimer !== null) {
    window.clearTimeout(saveTimer);
    saveTimer = null;
  }
  if (saveIdleHandle !== null && typeof window.cancelIdleCallback === "function") {
    window.cancelIdleCallback(saveIdleHandle);
    saveIdleHandle = null;
  }
}

function ensurePendingSavePromise() {
  if (savePendingPromise) return savePendingPromise;
  savePendingPromise = new Promise((resolve) => {
    resolveSavePendingPromise = resolve;
  });
  return savePendingPromise;
}

async function flushPendingSave() {
  clearScheduledSave();
  if (flushSavePromise) return flushSavePromise;

  const pendingPromise = ensurePendingSavePromise();
  const resolvePending = resolveSavePendingPromise;
  savePendingPromise = null;
  resolveSavePendingPromise = null;

  flushSavePromise = (serverStateSavePromise || Promise.resolve())
    .then(() => {
      serverStateSavePromise = saveServerStateSnapshot();
      return serverStateSavePromise;
    })
    .catch(() => {})
    .finally(() => {
      serverStateSavePromise = null;
      flushSavePromise = null;
      resolvePending?.();
    });

  await flushSavePromise;
  return pendingPromise;
}

function schedulePendingSave() {
  if (typeof window === "undefined") {
    void flushPendingSave();
    return;
  }
  if (saveTimer !== null || saveIdleHandle !== null) return;

  saveTimer = window.setTimeout(() => {
    saveTimer = null;
    if (typeof window.requestIdleCallback === "function") {
      saveIdleHandle = window.requestIdleCallback(
        () => {
          saveIdleHandle = null;
          void flushPendingSave();
        },
        { timeout: 420 }
      );
      return;
    }
    void flushPendingSave();
  }, SAVE_DEBOUNCE_MS);
}

async function saveAll(options = {}) {
  const { lazy = false } = options;
  const pendingPromise = ensurePendingSavePromise();
  if (lazy) {
    schedulePendingSave();
    return pendingPromise;
  }
  await flushPendingSave();
  return pendingPromise;
}

async function saveSettings() {
  if (baseUrlLocked) {
    config.value.baseUrl = ENV_DEFAULT_BASE_URL;
  } else {
    config.value.baseUrl = normalizeBaseUrl(config.value.baseUrl);
  }

  if (!config.value.baseUrl || !config.value.apiKey || !config.value.model) {
    ElMessage.warning(t("saveRequired"));
    return;
  }

  config.value.s3 = normalizeS3Config(config.value.s3);
  if (config.value.storageMode === "s3" && !isS3ConfigComplete(config.value.s3)) {
    ElMessage.warning(t("s3Incomplete"));
    return;
  }

  if (sending.value) {
    await stopGenerating({ silent: true });
  }

  resetTransientRequestState({ resetChatApiMode: true });

  if (config.value.storageMode === "s3") {
    await loadSessionsFromS3({ silent: true });
    await saveAll();
    await syncS3Now({ silent: true });
  } else {
    resetS3PrimedState();
    await saveAll();
  }

  openSettings.value = false;
  ElMessage.success(t("saveSuccess"));
}

async function handleModelChange() {
  if (!sending.value) {
    resetTransientRequestState({ resetChatApiMode: true });
  }
  const countOptions = getImageCountOptions(config.value.model);
  if (!countOptions.includes(config.value.imageGeneration?.n)) {
    config.value.imageGeneration.n = countOptions[0] || 1;
  }
  const supportedSizes = getImageSizeOptions(config.value.model);
  if (!isFlexibleImageSizeModel(config.value.model) && !supportedSizes.includes(config.value.imageGeneration?.size)) {
    config.value.imageGeneration.size = supportedSizes[0] || defaultImageGenerationConfig().size;
  }
  const backgroundOptions = getImageBackgroundOptions(config.value.model);
  if (!backgroundOptions.includes(config.value.imageGeneration?.background)) {
    config.value.imageGeneration.background = "auto";
  }
  await saveAll();
}

async function handleImageExpertModeChange() {
  await saveAll({ lazy: true });
}

async function proxyFetch(targetUrl, init = {}) {
  const { proxyKind = "", ...requestInit } = init;
  const directRequestInit = {
    ...requestInit,
    headers: new Headers(requestInit.headers || {})
  };

  if (String(targetUrl || "").startsWith(PLATFORM_API_ROOT)) {
    return directFetch(targetUrl, directRequestInit);
  }

  if (REQUEST_MODE === "direct") {
    return directFetch(targetUrl, directRequestInit);
  }

  if (shouldBypassProxy()) {
    try {
      return await directFetch(targetUrl, directRequestInit);
    } catch (error) {
      if (isDirectCorsBlockedError(error)) {
        resetProxyAvailability();
      }
      throw error;
    }
  }

  try {
    const response = await proxyRequest(targetUrl, proxyKind, requestInit);
    if (REQUEST_MODE === "proxy" || !shouldRetryDirect(response)) {
      resetProxyAvailability();
      return response;
    }
    markProxyUnavailable();
  } catch (error) {
    if (REQUEST_MODE === "auto") {
      markProxyUnavailable();
    }
    if (REQUEST_MODE === "proxy") throw error;
  }

  try {
    return await directFetch(targetUrl, directRequestInit);
  } catch (error) {
    if (isDirectCorsBlockedError(error)) {
      resetProxyAvailability();
    }
    throw error;
  }
}

function formatProxyError(status, errorText) {
  const text = String(errorText || "").trim();
  if (text.startsWith("<!DOCTYPE html>") || text.startsWith("<html")) {
    return `HTTP ${status}: Upstream gateway returned an HTML error page.`;
  }

  return `HTTP ${status}: ${text.slice(0, 240)}`;
}

async function fetchModels() {
  if (authUser.value) {
    loadingModels.value = true;
    try {
      await loadPlatformConfig();
      await saveAll({ lazy: true });
      ElMessage.success(t("modelsSynced"));
    } catch (error) {
      ElMessage.error(error.message || t("modelFetchFailed"));
    } finally {
      loadingModels.value = false;
    }
    return;
  }

  if (!config.value.baseUrl || !config.value.apiKey) {
    openSettings.value = true;
    return;
  }

  loadingModels.value = true;
  try {
    const response = await proxyFetch(buildEndpoint("models"), {
      method: "GET",
      headers: { Authorization: `Bearer ${config.value.apiKey}` },
      proxyKind: "models"
    });

    if (!response.ok) {
      const errorText = await response.text().catch(() => "");
      throw new Error(formatProxyError(response.status, errorText));
    }

    const contentType = response.headers.get("content-type") || "";
    if (!contentType.includes("application/json")) {
      const text = await response.text().catch(() => "");
      throw new Error(formatProxyError(response.status || 200, text || contentType));
    }

    const json = await response.json();
    const modelIds = Array.isArray(json?.data)
      ? json.data.map((item) => item?.id).filter(Boolean)
      : Array.isArray(json?.models)
        ? json.models.map((item) => item?.id || item).filter(Boolean)
        : [];

    config.value.availableModels = modelIds;
    if (!config.value.model && modelIds.length) config.value.model = modelIds[0];
    await saveAll();
    ElMessage.success(t("modelsSynced"));
  } catch (error) {
    reportInternalError("models.fetch", error, {
      baseUrl: getEffectiveBaseUrl(),
      endpoint: buildEndpoint("models")
    });
    ElMessage.error(t("modelFetchFailed"));
  } finally {
    loadingModels.value = false;
  }
}

async function buildAttachmentInputs(attachment) {
  if (attachment.kind === "image" && attachment.dataUrl) {
    return [{ type: "input_image", image_url: await attachmentToOptimizedDataUrl(attachment), detail: "auto" }];
  }

  if (attachment.textContent) {
    return [
      {
        type: "input_text",
        text: `Attached file: ${attachment.name}\n\n${truncateTextByChars(
          attachment.textContent,
          MAX_TEXT_ATTACHMENT_CHARS
        )}`
      }
    ];
  }

  if (attachment.fileData) {
    return [
      {
        type: "input_file",
        filename: attachment.name,
        file_data: attachment.fileData
      }
    ];
  }

  return [];
}

function shouldIncludeImagesInConversationContext() {
  return isImageGenerationModel();
}

function getContextAttachments(message) {
  const attachments = Array.isArray(message?.attachments) ? message.attachments : [];
  if (shouldIncludeImagesInConversationContext()) return attachments;
  return attachments.filter((attachment) => attachment?.kind !== "image");
}

function collectTextualAttachmentContext(attachments = [], options = {}) {
  const { includeImageMarkers = false } = options;
  const lines = [];

  for (const attachment of attachments) {
    if (attachment.kind === "image") {
      if (includeImageMarkers) lines.push(`[Image reference: ${attachment.name}]`);
      continue;
    }

    if (attachment.textContent) {
      lines.push(
        `Attached file: ${attachment.name}\n${truncateTextByChars(
          attachment.textContent,
          MAX_TEXT_ATTACHMENT_CHARS
        )}`
      );
      continue;
    }

    lines.push(`Attached file: ${attachment.name}`);
  }

  return lines;
}

function buildOptimizedImagePrompt(textPrompt, options = {}) {
  const { mode = "generate", hasReferenceImages = false, extraDirection = "" } = options;
  const normalizedPrompt = String(textPrompt || "").trim();
  const normalizedExtraDirection = String(extraDirection || "").trim();
  if (!normalizedPrompt) return "";

  const promptSections = [
    "You are an expert image director and prompt optimizer.",
    "Turn the user's request into a strong production-ready image prompt while preserving the original intent.",
    "Improve clarity, subject definition, composition, camera framing, lighting, materials, color harmony, atmosphere, and detail.",
    "When people are present, prioritize realistic anatomy, natural head-to-body proportion, believable skin texture, symmetrical eyes, clean hands, coherent pose, and consistent perspective.",
    "Keep the result concise but specific. Do not mention these instructions in the image."
  ];

  if (mode === "edit" || hasReferenceImages) {
    promptSections.push(
      "Use the reference image(s) as the main visual anchor. Preserve identity, pose, composition, wardrobe, and scene structure unless the user explicitly asks to change them."
    );
  }

  if (normalizedExtraDirection) {
    promptSections.push(`Additional creative direction: ${normalizedExtraDirection}`);
  }

  promptSections.push(`User request: ${normalizedPrompt}`);
  promptSections.push(
    "Final image goals: high visual coherence, strong focal point, crisp subject separation, natural lighting, refined texture detail, and polished cinematic quality."
  );

  return promptSections.join("\n");
}

async function requestOptimizedImagePrompt(textPrompt, options = {}) {
  const { mode = "generate", hasReferenceImages = false, extraDirection = "", signal } = options;
  const normalizedPrompt = String(textPrompt || "").trim();
  if (!normalizedPrompt) return "";

  const fallbackPrompt = buildOptimizedImagePrompt(normalizedPrompt, {
    mode,
    hasReferenceImages,
    extraDirection
  });

  try {
    const optimizerNotes = [
      "Rewrite the user's image request into one strong final prompt for an image generation model.",
      "Preserve the user's intent. Do not explain your reasoning.",
      "Output only the final optimized prompt text.",
      "Make it visually specific and production-ready.",
      "Improve subject clarity, composition, camera framing, lighting, materials, color harmony, mood, and detail.",
      "If people are present, prioritize realistic anatomy, natural head-to-body proportions, believable skin texture, clean hands, coherent pose, and consistent perspective."
    ];

    if (mode === "edit" || hasReferenceImages) {
      optimizerNotes.push(
        "Reference image guidance: keep the reference image as the main anchor and preserve identity, pose, wardrobe, and composition unless the user explicitly requests changes."
      );
    }

    if (String(extraDirection || "").trim()) {
      optimizerNotes.push(`Additional creative direction: ${String(extraDirection || "").trim()}`);
    }

    const response = await proxyFetch(buildEndpoint("responses"), {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${config.value.apiKey}`
      },
      body: JSON.stringify({
        model: IMAGE_PROMPT_OPTIMIZER_MODEL,
        input: [
          {
            role: "developer",
            content: optimizerNotes.join("\n")
          },
          {
            role: "user",
            content: normalizedPrompt
          }
        ]
      }),
      signal,
      proxyKind: "responses"
    });

    if (!response.ok) {
      throw new Error(await response.text().catch(() => ""));
    }

    const json = await response.json().catch(() => ({}));
    const optimizedPrompt = extractResponseText(json).trim();
    return optimizedPrompt || fallbackPrompt;
  } catch (error) {
    if (isAbortError(error)) throw error;
    reportInternalError("image.prompt.optimize", error, {
      model: IMAGE_PROMPT_OPTIMIZER_MODEL
    });
    return fallbackPrompt;
  }
}

function buildImagePrompt(session, currentMessage) {
  void session;
  const textPrompt = String(currentMessage?.content || "").trim();
  if (!textPrompt) return "";
  return textPrompt;
}

function getImageAttachments(message) {
  return (message?.attachments || []).filter((attachment) => attachment?.kind === "image" && attachment?.dataUrl);
}

function collectImageReferenceAttachments(session, currentMessage) {
  void session;
  return getImageAttachments(currentMessage);
}

function dataUrlToBlob(dataUrl) {
  const source = String(dataUrl || "");
  const match = source.match(/^data:([^;,]+)?(;base64)?,(.*)$/);
  if (!match) return null;

  const mimeType = match[1] || "application/octet-stream";
  const isBase64 = Boolean(match[2]);
  const body = match[3] || "";
  const byteString = isBase64 ? atob(body) : decodeURIComponent(body);
  const bytes = new Uint8Array(byteString.length);

  for (let index = 0; index < byteString.length; index += 1) {
    bytes[index] = byteString.charCodeAt(index);
  }

  return new Blob([bytes], { type: mimeType });
}

async function attachmentToBlob(attachment) {
  const source = String(attachment?.dataUrl || "").trim();
  if (!source) return null;
  if (source.startsWith("data:")) return dataUrlToBlob(source);

  try {
    const response = await fetch(source);
    if (!response.ok) {
      throw new Error(`Failed to fetch image: ${response.status}`);
    }
    return await response.blob();
  } catch (error) {
    reportInternalError("attachment.image.fetch", error, {
      fileName: attachment?.name || "",
      source
    });
    return null;
  }
}

async function attachmentToFile(attachment, index = 0, options = {}) {
  const { optimize = false } = options;
  const blob = await attachmentToBlob(attachment);
  if (!blob) return null;
  const mimeType = attachment?.mimeType || blob.type || "image/png";
  const fallbackName = renameFileForMimeType(`reference-${index + 1}`, mimeType);
  let imageFile = new File([blob], renameFileForMimeType(attachment?.name || fallbackName, mimeType), {
    type: mimeType
  });

  if (optimize) {
    imageFile = await optimizeImageFile(imageFile);
  }

  return imageFile;
}

async function attachmentToOptimizedDataUrl(attachment) {
  const source = String(attachment?.dataUrl || "").trim();
  if (!source) return "";

  const cached = optimizedImageDataUrlCache.get(source);
  if (cached) return cached;

  try {
    const imageFile = await attachmentToFile(attachment, 0, { optimize: true });
    if (!imageFile) return source;

    const dataUrl = await readFileAsDataUrl(imageFile);
    optimizedImageDataUrlCache.set(source, dataUrl);
    return dataUrl;
  } catch (error) {
    reportInternalError("attachment.image.encode", error, { fileName: attachment?.name || "" });
    return source;
  }
}

function estimateBase64Size(base64Text = "") {
  const source = String(base64Text || "").trim();
  if (!source) return 0;
  const padding = source.endsWith("==") ? 2 : source.endsWith("=") ? 1 : 0;
  return Math.max(0, Math.floor((source.length * 3) / 4) - padding);
}

function wait(ms) {
  return new Promise((resolve) => {
    window.setTimeout(resolve, ms);
  });
}

function shouldUseImageTaskRun() {
  const endpoint = String(getEffectiveBaseUrl() || "").trim().toLowerCase();
  if (endpoint.includes("api.openai.com")) return false;
  return true;
}

function shouldStreamImageRequest(model = config.value.model) {
  return normalizeModelId(model).startsWith("gpt-image");
}

function buildImageTaskId(session, currentMessage, mode) {
  void session;
  void currentMessage;
  void mode;
  const randomBytes = new Uint8Array(8);
  crypto.getRandomValues(randomBytes);
  const randomText = Array.from(randomBytes, (byte) => byte.toString(36).padStart(2, "0")).join("");
  return `chat-${Date.now().toString(36)}-${randomText}`;
}

function appendImageTaskRunFields(target, taskId) {
  if (target instanceof FormData) {
    target.append("taskrun", "true");
    target.append("taskid", taskId);
    return target;
  }

  return {
    ...target,
    taskrun: true,
    taskid: taskId
  };
}

function getImageTaskId(json) {
  return String(json?.id || json?.taskid || json?.task_id || "").trim();
}

function isImageTaskPendingStatus(status) {
  return ["queued", "pending", "running", "in_progress"].includes(String(status || "").toLowerCase());
}

function getImageTaskItems(json) {
  if (Array.isArray(json?.data)) return json.data;
  if (Array.isArray(json?.items)) return json.items;
  if (json && typeof json === "object" && getImageTaskId(json)) return [json];
  return [];
}

async function fetchImageTaskStatus(taskId, signal) {
  const endpoint = buildEndpoint("image-tasks");
  if (!endpoint || !taskId) return null;
  const response = await proxyFetch(`${endpoint}?ids=${encodeURIComponent(taskId)}`, {
    method: "GET",
    headers: {
      Authorization: `Bearer ${config.value.apiKey}`
    },
    signal,
    proxyKind: "image-tasks"
  });

  if (!response.ok) {
    const errorText = await response.text().catch(() => "");
    throw new Error(formatProxyError(response.status, errorText));
  }

  const json = await readImageResponseJson(response, { stream: false });
  return getImageTaskItems(json).find((item) => getImageTaskId(item) === taskId) || getImageTaskItems(json)[0] || null;
}

async function waitForImageTaskResult(initialTask, signal) {
  let task = initialTask;
  const taskId = getImageTaskId(task);
  if (!taskId) return task;

  for (let attempt = 0; attempt < 240; attempt += 1) {
    if (signal?.aborted) throw new DOMException("The operation was aborted.", "AbortError");
    const status = String(task?.status || "").toLowerCase();
    if (imagePayloadHasContent(task)) return normalizeImageResponsePayload(task);
    if (isImageTaskErrorStatus(status)) throw new Error(extractImageTaskError(task));
    if (!isImageTaskPendingStatus(status) && attempt > 0) return task;
    await wait(Math.min(1200 + attempt * 120, 3000));
    task = await fetchImageTaskStatus(taskId, signal);
    if (!task) throw new Error(t("imageRequestFailed"));
  }

  throw new Error("Image task timed out");
}

function getGeneratedImageItems(json) {
  if (!json || typeof json !== "object") return [];
  if (Array.isArray(json.data)) return json.data;
  if (Array.isArray(json.images)) return json.images;
  if (json.response && typeof json.response === "object") return getGeneratedImageItems(json.response);
  if (
    String(
      json.b64_json ||
        json.url ||
        json.result ||
        json.image_b64 ||
        json.image_base64 ||
        json.base64 ||
        json.image_url ||
        ""
    ).trim()
  ) {
    return [json];
  }
  return [];
}

function buildImageGenerationOptions() {
  const options = normalizeImageGenerationConfig(config.value.imageGeneration);
  const isFlexibleSize = isFlexibleImageSizeModel(config.value.model);
  const supportedSizes = getImageSizeOptions(config.value.model);
  if (!isFlexibleSize && !supportedSizes.includes(options.size)) {
    options.size = supportedSizes[0] || "1024x1024";
  }
  const countOptions = getImageCountOptions(config.value.model);
  const payload = {
    n: countOptions.includes(options.n) ? options.n : countOptions[0],
    size: isFlexibleSize ? resolveFlexibleImageSize(options.aspect, options.resolution) : options.size,
    quality: options.quality,
    background: getImageBackgroundOptions(config.value.model).includes(options.background) ? options.background : "auto",
    output_format: options.output_format,
    moderation: options.moderation
  };

  if (options.output_format !== "png") {
    payload.output_compression = options.output_compression;
  }

  return payload;
}

function parseJsonSafely(text) {
  try {
    return JSON.parse(text);
  } catch {
    return null;
  }
}

function imagePayloadHasContent(json) {
  const items = getGeneratedImageItems(json);

  return items.some((item) => {
    if (typeof item === "string") return !!item.trim();
    return !!String(
      item?.b64_json ||
        item?.url ||
        item?.result ||
        item?.image_b64 ||
        item?.image_base64 ||
        item?.base64 ||
        item?.image_url ||
        ""
    ).trim();
  });
}

function parseJsonStringLiteral(value) {
  const text = String(value || "");
  if (!text) return "";
  try {
    return JSON.parse(`"${text.replace(/"/g, '\\"')}"`);
  } catch {
    return text;
  }
}

function extractImagePayloadFromText(text) {
  const source = String(text || "");
  const b64Matches = [...source.matchAll(/"b64_json"\s*:\s*"((?:\\.|[^"\\])*)"/g)];
  const lastB64 = b64Matches[b64Matches.length - 1]?.[1];
  if (lastB64) {
    return {
      data: [
        {
          b64_json: parseJsonStringLiteral(lastB64)
        }
      ]
    };
  }

  const urlMatches = [...source.matchAll(/"url"\s*:\s*"((?:\\.|[^"\\])*)"/g)];
  const lastUrl = urlMatches[urlMatches.length - 1]?.[1];
  if (lastUrl) {
    return {
      data: [
        {
          url: parseJsonStringLiteral(lastUrl)
        }
      ]
    };
  }

  return null;
}

function normalizeImageResponsePayload(json) {
  if (!json || typeof json !== "object") return json;
  if (json.response && typeof json.response === "object" && imagePayloadHasContent(json.response)) {
    return normalizeImageResponsePayload(json.response);
  }
  if (Array.isArray(json.data) || Array.isArray(json.images)) return json;
  const items = getGeneratedImageItems(json);
  if (!items.length) return json;
  return {
    ...json,
    data: items
  };
}

function parseSseJsonEvents(text) {
  const events = [];
  let eventName = "";
  let dataLines = [];

  const flushEvent = () => {
    if (!dataLines.length) return;
    const data = dataLines.join("\n").trim();
    const currentEventName = eventName;
    eventName = "";
    dataLines = [];
    if (!data || data === "[DONE]") return;
    const json = parseJsonSafely(data);
    if (json) events.push({ eventName: currentEventName, json });
  };

  for (const rawLine of String(text || "").split(/\r?\n/)) {
    const line = rawLine.trim();
    if (!line) {
      flushEvent();
      continue;
    }
    if (line.startsWith("event:")) {
      eventName = line.slice(6).trim();
      continue;
    }
    if (!line.startsWith("data:")) continue;
    dataLines.push(line.slice(5).trimStart());
  }
  flushEvent();

  return events;
}

function extractImageStreamError(json) {
  if (!json || typeof json !== "object") return "";
  if (json.type === "error" || json.type === "response.failed") {
    return extractImageTaskError(json);
  }
  if (json.error) return extractImageTaskError(json);
  return "";
}

function isImageStreamCompletion(eventName, json) {
  const event = String(eventName || "").toLowerCase();
  const type = String(json?.type || "").toLowerCase();
  const object = String(json?.object || "").toLowerCase();
  return (
    event.endsWith(".completed") ||
    event.endsWith(".result") ||
    type.endsWith(".completed") ||
    object === "image.generation.result"
  );
}

async function readImageResponseStreamJson(response) {
  if (!response.body) return readImageResponseJson(response, { stream: false });

  const reader = response.body.getReader();
  const decoder = new TextDecoder();
  let buffer = "";
  let rawText = "";
  let eventName = "";
  let dataLines = [];
  let lastJson = null;
  let lastImageJson = null;

  const flushEvent = async () => {
    if (!dataLines.length) return null;
    const data = dataLines.join("\n").trim();
    const currentEventName = eventName;
    eventName = "";
    dataLines = [];
    if (!data || data === "[DONE]") return null;

    const json = parseJsonSafely(data);
    if (!json) return null;
    lastJson = json;

    const errorMessage = extractImageStreamError(json);
    if (errorMessage) throw new Error(errorMessage);

    if (imagePayloadHasContent(json)) {
      const normalized = normalizeImageResponsePayload(json);
      lastImageJson = normalized;
      if (isImageStreamCompletion(currentEventName, json)) return normalized;
    }
    return null;
  };

  const processLine = async (rawLine) => {
    const line = rawLine.trim();
    if (!line) return flushEvent();
    if (line.startsWith(":")) return null;
    if (line.startsWith("event:")) {
      eventName = line.slice(6).trim();
      return null;
    }
    if (line.startsWith("data:")) {
      dataLines.push(line.slice(5).trimStart());
    }
    return null;
  };

  try {
    while (true) {
      const { done, value } = await reader.read();
      if (done) break;

      const chunk = decoder.decode(value, { stream: true });
      rawText += chunk;
      buffer += chunk;
      const lines = buffer.split(/\r?\n/);
      buffer = lines.pop() || "";

      for (const line of lines) {
        const finalJson = await processLine(line);
        if (finalJson) {
          await reader.cancel().catch(() => {});
          return finalJson;
        }
      }
    }

    if (buffer) {
      const finalJson = await processLine(buffer);
      if (finalJson) return finalJson;
    }
    const finalJson = await flushEvent();
    if (finalJson) return finalJson;
  } finally {
    reader.releaseLock();
  }

  if (lastImageJson) return lastImageJson;

  const json = parseJsonSafely(rawText);
  if (json) return normalizeImageResponsePayload(json);

  const rawImagePayload = extractImagePayloadFromText(rawText);
  return rawImagePayload || lastJson || {};
}

async function readImageResponseJson(response, options = {}) {
  if (options.stream) return readImageResponseStreamJson(response);

  const text = await response.text().catch(() => "");
  const json = parseJsonSafely(text);
  if (json) return normalizeImageResponsePayload(json);

  const events = parseSseJsonEvents(text);
  const reversedEvents = [...events].reverse();
  const finalImageResult = reversedEvents.find(
    ({ eventName, json: event }) => isImageStreamCompletion(eventName, event) && imagePayloadHasContent(event)
  );
  const imageEvent = reversedEvents.find(({ json: event }) => imagePayloadHasContent(event));
  const rawImagePayload = extractImagePayloadFromText(text);
  return normalizeImageResponsePayload(
    finalImageResult?.json ||
    imageEvent?.json ||
    rawImagePayload ||
    reversedEvents.find(({ json: event }) => event && typeof event === "object")?.json ||
    {}
  );
}

function resolveGeneratedImageMimeType(item) {
  const explicitMime = String(item?.mime_type || item?.mimeType || "").trim();
  if (explicitMime.startsWith("image/")) return explicitMime;

  const format = String(item?.output_format || item?.format || "").trim().toLowerCase();
  if (format === "jpg") return "image/jpeg";
  if (format) return `image/${format}`;

  const url = String(item?.url || "");
  if (/\.jpe?g(\?|$)/i.test(url)) return "image/jpeg";
  if (/\.webp(\?|$)/i.test(url)) return "image/webp";
  if (/\.gif(\?|$)/i.test(url)) return "image/gif";
  return "image/png";
}

function extractGeneratedImageAttachments(json) {
  const items = getGeneratedImageItems(json);
  const createdAt = Date.now();

  return items
    .map((item, index) => {
      if (typeof item === "string" && item) {
        const mimeType = item.startsWith("data:") ? item.slice(5, item.indexOf(";")) || "image/png" : "image/png";
        return {
          id: uid(),
          kind: "image",
          name: `generated-${createdAt}-${index + 1}.png`,
          size: item.startsWith("data:") ? estimateBase64Size(item.split(",")[1] || "") : 0,
          mimeType,
          mimeCategory: "IMG",
          dataUrl: item
        };
      }

      let b64 = String(
        item?.b64_json || item?.result || item?.image_b64 || item?.image_base64 || item?.base64 || ""
      ).trim();
      const url = String(item?.url || item?.image_url || "").trim();
      if (!b64 && !url) return null;

      const mimeType = resolveGeneratedImageMimeType(item);
      const extension = mimeType.split("/")[1] || "png";
      if (b64.startsWith("data:")) {
        const commaIndex = b64.indexOf(",");
        b64 = commaIndex >= 0 ? b64.slice(commaIndex + 1) : "";
      }
      return {
        id: uid(),
        kind: "image",
        name: `generated-${createdAt}-${index + 1}.${extension}`,
        size: b64 ? estimateBase64Size(b64) : 0,
        mimeType,
        mimeCategory: "IMG",
        dataUrl: b64 ? `data:${mimeType};base64,${b64}` : url
      };
    })
    .filter(Boolean);
}

function extractImageTaskError(task) {
  const error = task?.error;
  if (typeof error === "string" && error.trim()) return error.trim();
  if (typeof error?.message === "string" && error.message.trim()) return error.message.trim();
  if (typeof task?.response?.error?.message === "string" && task.response.error.message.trim()) {
    return task.response.error.message.trim();
  }
  if (typeof task?.message === "string" && task.message.trim()) return task.message.trim();
  return t("imageRequestFailed");
}

function isImageTaskErrorStatus(status) {
  return ["error", "failed", "cancelled", "canceled"].includes(String(status || "").toLowerCase());
}

function extractGeneratedImageRevisedPrompt(json) {
  if (typeof json?.revised_prompt === "string" && json.revised_prompt.trim()) {
    return json.revised_prompt.trim();
  }

  const items = Array.isArray(json?.data)
    ? json.data
    : Array.isArray(json?.images)
      ? json.images
      : [];

  for (const item of items) {
    if (typeof item?.revised_prompt === "string" && item.revised_prompt.trim()) {
      return item.revised_prompt.trim();
    }
  }

  return "";
}

async function requestImageGeneration(session, currentMessage, signal) {
  const rawPrompt = buildImagePrompt(session, currentMessage);
  if (!rawPrompt) {
    throw new Error(t("imagePromptRequired"));
  }

  const mode = resolveImageRequestMode(currentMessage);
  const imageOptions = buildImageGenerationOptions();
  const useImageTaskRun = shouldUseImageTaskRun();
  const taskId = useImageTaskRun ? buildImageTaskId(session, currentMessage, mode) : "";
  const useImageStream = shouldStreamImageRequest() && !useImageTaskRun;
  const prompt = rawPrompt;
  const referenceImages = (
    await Promise.all(
      collectImageReferenceAttachments(session, currentMessage).map((attachment, index) =>
        attachmentToFile(attachment, index, { optimize: true })
      )
    )
  ).filter(Boolean);
  const requestInit = {
    method: "POST",
    headers: {
      Authorization: `Bearer ${config.value.apiKey}`
    },
    signal
  };
  const sendImageRequest = async () => {
    if (mode === "edit" && referenceImages.length) {
      const formData = new FormData();
      formData.append("model", config.value.model);
      formData.append("prompt", prompt);
      for (const [key, value] of Object.entries(imageOptions)) {
        formData.append(key, String(value));
      }
      for (const imageFile of referenceImages) {
        formData.append("image[]", imageFile);
      }
      if (useImageTaskRun) {
        appendImageTaskRunFields(formData, taskId);
      } else if (useImageStream) {
        formData.append("stream", "true");
      }

      return proxyFetch(buildEndpoint("image-edits"), {
        ...requestInit,
        headers: useImageStream
          ? {
              ...requestInit.headers,
              Accept: "text/event-stream"
            }
          : requestInit.headers,
        body: formData,
        proxyKind: "image-edits"
      });
    }

    return proxyFetch(buildEndpoint("images"), {
      ...requestInit,
      headers: {
        ...requestInit.headers,
        ...(useImageStream ? { Accept: "text/event-stream" } : {}),
        "Content-Type": "application/json"
      },
      body: JSON.stringify({
        ...(useImageTaskRun
          ? appendImageTaskRunFields(
              {
                model: config.value.model,
                prompt,
                ...imageOptions
              },
              taskId
            )
          : {
              model: config.value.model,
              prompt,
              ...imageOptions,
              ...(useImageStream ? { stream: true } : {})
            })
      }),
      proxyKind: "images"
    });
  };

  const response = await sendImageRequest();
  if (!response.ok) {
    const errorText = await response.text().catch(() => "");
    const error = new Error(formatProxyError(response.status, errorText));
    error.status = response.status;
    error.imagePayload = {
      model: config.value.model,
      prompt,
      ...imageOptions
    };
    throw error;
  }

  const json = await readImageResponseJson(response, { stream: useImageStream });
  const taskStatus = String(json?.status || "").toLowerCase();
  let resultJson = json;

  if (isImageTaskErrorStatus(taskStatus)) {
    throw new Error(extractImageTaskError(json));
  }
  if (!imagePayloadHasContent(resultJson) && useImageTaskRun && isImageTaskPendingStatus(taskStatus)) {
    resultJson = await waitForImageTaskResult(json, signal);
  }

  const revisedPrompt = extractGeneratedImageRevisedPrompt(resultJson);
  const displayPrompt = revisedPrompt || prompt || rawPrompt;
  return {
    attachments: extractGeneratedImageAttachments(resultJson),
    revisedPrompt: displayPrompt
  };
}

async function buildChatCompletionContent(message, options = {}) {
  const { isCurrentMessage = false } = options;
  const content = [];
  const historyCharLimit = getHistoryCharLimit(message);
  const attachments = getContextAttachments(message);

  if (message.content?.trim()) {
    content.push({
      type: "text",
      text: isCurrentMessage
        ? message.content.trim()
        : truncateTextByChars(message.content.trim(), historyCharLimit)
    });
  }

  for (const attachment of attachments) {
    if (attachment.kind === "image" && attachment.dataUrl) {
      content.push({
        type: "image_url",
        image_url: {
          url: await attachmentToOptimizedDataUrl(attachment),
          detail: "auto"
        }
      });
      continue;
    }

    if (attachment.textContent) {
      content.push({
        type: "text",
        text: `Attached file: ${attachment.name}\n\n${truncateTextByChars(
          attachment.textContent,
          MAX_TEXT_ATTACHMENT_CHARS
        )}`
      });
      continue;
    }

    content.push({
      type: "text",
      text: `Attached file: ${attachment.name}`
    });
  }

  if (!content.length) return "";
  if (content.length === 1 && content[0].type === "text") return content[0].text;
  return content;
}

async function buildMessageInput(message, options = {}) {
  const { isCurrentMessage = false } = options;
  const content = [];
  const attachments = getContextAttachments(message);
  if (message.content?.trim()) {
    const historyCharLimit = getHistoryCharLimit(message);
    content.push({
      type: "input_text",
      text: isCurrentMessage
        ? message.content.trim()
        : truncateTextByChars(message.content.trim(), historyCharLimit)
    });
  }

  for (const attachment of attachments) {
    content.push(...(await buildAttachmentInputs(attachment)));
  }

  return content;
}

function sessionHasImageContent(session) {
  return getSessionCurrentPath(session).some((message) =>
    (message.attachments || []).some((attachment) => attachment.kind === "image")
  );
}

async function buildRequestBody() {
  const path = sliceContextPath(getSessionCurrentPath(currentSession.value));
  const input = [];
  const lastMessageId = path[path.length - 1]?.id || "";

  if (config.value.systemPrompt?.trim()) {
    input.push({
      role: "developer",
      content: config.value.systemPrompt.trim()
    });
  }

  for (const message of path) {
    if (message.kind === "error") continue;

    if (message.role === "assistant") {
      if (message.content?.trim()) {
        const historyCharLimit = getHistoryCharLimit(message);
        input.push({
          role: "assistant",
          content:
            message.id === lastMessageId
              ? message.content.trim()
              : truncateTextByChars(message.content.trim(), historyCharLimit)
        });
      }
      continue;
    }

    const hasAttachments = getContextAttachments(message).length > 0;
    if (!hasAttachments) {
      if (message.content?.trim()) {
        const historyCharLimit = getHistoryCharLimit(message);
        input.push({
          role: message.role,
          content:
            message.id === lastMessageId
              ? message.content.trim()
              : truncateTextByChars(message.content.trim(), historyCharLimit)
        });
      }
      continue;
    }

    const content = await buildMessageInput(message, {
      isCurrentMessage: message.id === lastMessageId
    });
    if (!content.length) continue;
    input.push({
      role: message.role,
      content
    });
  }

  return {
    model: config.value.model,
    store: true,
    background: supportsBackgroundResponses(),
    stream: true,
    input
  };
}

async function buildChatCompletionsBody() {
  const path = sliceContextPath(getSessionCurrentPath(currentSession.value));
  const messagesPayload = [];
  const lastMessageId = path[path.length - 1]?.id || "";

  if (config.value.systemPrompt?.trim()) {
    messagesPayload.push({
      role: "system",
      content: config.value.systemPrompt.trim()
    });
  }

  for (const message of path) {
    if (message.kind === "error") continue;
    const content = await buildChatCompletionContent(message, {
      isCurrentMessage: message.id === lastMessageId
    });
    if (!content || (Array.isArray(content) && !content.length)) continue;
    messagesPayload.push({
      role: message.role,
      content
    });
  }

  return {
    model: config.value.model,
    stream: true,
    messages: messagesPayload
  };
}

function shouldFallbackToChat(status, errorText = "") {
  const text = String(errorText || "").trim().toLowerCase();
  if ([404, 405, 415, 422, 500, 502, 503, 504].includes(Number(status))) return true;
  if (text.startsWith("<!doctype html>") || text.startsWith("<html")) return true;
  if (text.includes("bad gateway") || text.includes("not supported")) return true;
  return false;
}

async function requestChatCompletions(signal) {
  const response = await proxyFetch(buildEndpoint("chat"), {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${config.value.apiKey}`
    },
    body: JSON.stringify(await buildChatCompletionsBody()),
    signal,
    proxyKind: "chat"
  });

  if (!response.ok) {
    const errorText = await response.text().catch(() => "");
    throw new Error(formatProxyError(response.status, errorText));
  }

  return { response, apiMode: "chat" };
}

function resolvePreferredChatApiMode() {
  const configuredMode = config.value.chatApiMode;
  if (configuredMode === "chat" || configuredMode === "responses") {
    return configuredMode;
  }

  try {
    const hostname = new URL(getEffectiveBaseUrl()).hostname.toLowerCase();
    if (hostname.includes("owlai.tech")) return "chat";
  } catch {}

  return "responses";
}

async function requestResponse(body, signal) {
  if (resolvePreferredChatApiMode() === "chat") {
    return requestChatCompletions(signal);
  }

  const response = await proxyFetch(buildEndpoint("responses"), {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${config.value.apiKey}`
    },
    body: JSON.stringify(body),
    signal,
    proxyKind: "responses"
  });

  if (!response.ok) {
    const errorText = await response.text().catch(() => "");
    if (shouldFallbackToChat(response.status, errorText)) {
      config.value.chatApiMode = "chat";
      await saveAll({ lazy: true });
      return requestChatCompletions(signal);
    }
    throw new Error(formatProxyError(response.status, errorText));
  }

  if (config.value.chatApiMode !== "responses") {
    config.value.chatApiMode = "responses";
      await saveAll({ lazy: true });
  }
  return { response, apiMode: "responses" };
}

function parseResponsesDelta(json) {
  if (typeof json?.delta === "string") return json.delta;
  if (typeof json?.output_text?.delta === "string") return json.output_text.delta;
  if (json?.type === "response.output_text.delta" && typeof json?.delta === "string") return json.delta;
  if (json?.type === "response.output_item.added") {
    const text = json?.item?.content?.map((item) => item?.text || "").join("");
    if (text) return text;
  }
  return "";
}

function parseChatCompletionsDelta(json) {
  const delta = json?.choices?.[0]?.delta?.content;
  if (typeof delta === "string") return delta;
  if (Array.isArray(delta)) {
    return delta.map((item) => item?.text || item?.content || "").join("");
  }
  return "";
}

function extractResponseId(json) {
  if (typeof json?.id === "string" && json.id) return json.id;
  if (typeof json?.response?.id === "string" && json.response.id) return json.response.id;
  return "";
}

async function consumeAssistantResponse(response, session, assistantIndex, apiMode = "responses") {
  if (!response.body) {
    const json = await response.json().catch(() => ({}));
    const responseId = extractResponseId(json);
    if (responseId) session.lastResponseId = responseId;
    session.messages[assistantIndex].pending = false;
    session.messages[assistantIndex].content =
      mergeAssistantContent(
        session.messages[assistantIndex].content,
        apiMode === "chat" ? String(json?.choices?.[0]?.message?.content || "") : extractResponseText(json)
      ) || t("noContent");
    await saveAll({ lazy: true });
    void syncSessionTitle(session);
    return;
  }

  const reader = response.body.getReader();
  const decoder = new TextDecoder();
  let buffer = "";
  let pendingDelta = "";
  let flushFrame = null;
  let flushWithTimeout = false;
  let streamedChars = String(session.messages[assistantIndex].content || "").length;
  const streamStartedAt = Date.now();

  const waitForFlushTick = () => {
    if (typeof window === "undefined") return Promise.resolve();
    return new Promise((resolve) => {
      if (typeof document !== "undefined" && document.hidden) {
        window.setTimeout(resolve, 56);
        return;
      }
      window.requestAnimationFrame(() => resolve());
    });
  };

  const flushPendingDelta = async () => {
    if (!pendingDelta) return;
    const resumedRecently =
      typeof document !== "undefined" && Date.now() - lastVisibilityResumeAt < 1400;
    const elapsed = Date.now() - streamStartedAt;
    const openingBurst = !resumedRecently && (elapsed < 900 || streamedChars < 160);
    const chunkSize = resumedRecently
      ? pendingDelta.length > 240
        ? 16
        : pendingDelta.length > 120
          ? 24
          : pendingDelta.length > 48
            ? 18
            : pendingDelta.length
      : openingBurst
        ? pendingDelta.length > 360
          ? 78
          : pendingDelta.length > 180
            ? 56
            : pendingDelta.length > 80
              ? 34
              : pendingDelta.length
        : pendingDelta.length > 320
          ? 26
          : pendingDelta.length > 160
            ? 38
            : pendingDelta.length;
    const nextChunk = pendingDelta.slice(0, chunkSize);
    session.messages[assistantIndex].content += nextChunk;
    streamedChars += nextChunk.length;
    pendingDelta = pendingDelta.slice(chunkSize);
    scrollBottom();
  };

  const scheduleDeltaFlush = async () => {
    if (typeof window === "undefined") {
      while (pendingDelta) {
        await flushPendingDelta();
      }
      return;
    }
    if (flushFrame !== null) return;
    await new Promise((resolve) => {
      const runFlush = async () => {
        flushFrame = null;
        flushWithTimeout = false;
        let flushCount = 0;
        do {
          await flushPendingDelta();
          flushCount += 1;
        } while (pendingDelta && flushCount < 2 && streamedChars < 220);
        if (pendingDelta) {
          void scheduleDeltaFlush();
        }
        resolve();
      };

      if (typeof document !== "undefined" && document.hidden) {
        flushWithTimeout = true;
        flushFrame = window.setTimeout(() => {
          void runFlush();
        }, 56);
        return;
      }

      const visibleDelay = Date.now() - streamStartedAt < 900 && streamedChars < 140 ? 18 : 0;
      if (visibleDelay > 0) {
        flushWithTimeout = true;
        flushFrame = window.setTimeout(() => {
          void runFlush();
        }, visibleDelay);
        return;
      }

      flushFrame = window.requestAnimationFrame(() => {
        void runFlush();
      });
    });
  };

  while (true) {
    const { done, value } = await reader.read();
    if (done) break;

    buffer += decoder.decode(value, { stream: true });
    const lines = buffer.split("\n");
    buffer = lines.pop() || "";

    for (const rawLine of lines) {
      const line = rawLine.trim();
      if (!line.startsWith("data:")) continue;

      const data = line.slice(5).trim();
      if (!data || data === "[DONE]") continue;

      try {
        const json = JSON.parse(data);
        if (apiMode === "responses") {
          const responseId = extractResponseId(json);
          if (responseId && responseId !== session.lastResponseId) {
            session.lastResponseId = responseId;
            await saveAll({ lazy: true });
          }
        }
        const delta = apiMode === "chat" ? parseChatCompletionsDelta(json) : parseResponsesDelta(json);
        if (delta) {
          pendingDelta += delta;
          void scheduleDeltaFlush();
        }
      } catch {}
    }
  }

  if (typeof window !== "undefined" && flushFrame !== null) {
    if (flushWithTimeout) {
      window.clearTimeout(flushFrame);
    } else {
      window.cancelAnimationFrame(flushFrame);
    }
    flushFrame = null;
    flushWithTimeout = false;
  }
  while (pendingDelta) {
    await flushPendingDelta();
    if (pendingDelta) await waitForFlushTick();
  }

  if (!session.messages[assistantIndex].content) {
    session.messages[assistantIndex].content = t("emptyResponse");
  }
  session.messages[assistantIndex].pending = false;
  void syncSessionTitle(session);
}

async function sendMessage() {
  const text = draft.value.trim();
  const attachments = pendingAttachments.value.map((attachment) => ({ ...attachment }));
  if ((!text && !attachments.length) || sending.value) {
    if (!sending.value && !text && !attachments.length) ElMessage.warning(t("emptyMessage"));
    return;
  }

  if (!config.value.baseUrl || !config.value.apiKey || !config.value.model) {
    openSettings.value = true;
    return;
  }

  const session = currentSession.value || createSession();
  const currentPath = getSessionCurrentPath(session);
  const previousMessage = currentPath[currentPath.length - 1] || null;
  if (!session.messages.length && session.titleSource !== "manual") {
    session.title = inferTitle(text || attachments[0]?.name || "");
    session.titleSource = "auto";
  }

  const userMessage = createMessage("user", text, {
    attachments,
    parentId: previousMessage?.id || null
  });

  if (previousMessage && !previousMessage.childrenIds.includes(userMessage.id)) {
    previousMessage.childrenIds.push(userMessage.id);
  }

  session.messages.push(userMessage);
  session.updatedAt = now();
  draft.value = "";
  pendingAttachments.value = [];
  await saveAll({ lazy: true });
  scrollBottom();
  await generateAssistantReply(session, userMessage);
}

function onInputKeydown(event) {
  if (event.key === "Enter" && !event.shiftKey) {
    event.preventDefault();
    sendMessage();
  }
}

function scrollBottom() {
  if (typeof window === "undefined") {
    nextTick(() => {
      if (messageBox.value) messageBox.value.scrollTop = messageBox.value.scrollHeight;
    });
    return;
  }

  if (scrollFrame !== null) return;
  scrollFrame = window.requestAnimationFrame(() => {
    scrollFrame = null;
    nextTick(() => {
      if (messageBox.value) messageBox.value.scrollTop = messageBox.value.scrollHeight;
    });
  });
}

watch(locale, () => {
  saveAll({ lazy: true });
});

watch(
  config,
  () => {
    saveAll({ lazy: true });
  },
  { deep: true }
);

watch(
  () => config.value.storageMode,
  (mode) => {
    if (mode === "s3") {
      resetS3PrimedState();
      return;
    }
    resetS3PrimedState();
    setS3Status("info", "");
  }
);

watch(
  () => getS3Fingerprint(config.value.s3),
  (fingerprint) => {
    if (!fingerprint || fingerprint === s3RemoteFingerprint) return;
    resetS3PrimedState();
  }
);

watch(currentSessionId, () => {
  saveAll({ lazy: true });
});

watch(
  () => sessions.value.length,
  () => {
    nextTick(() => updateSessionListMetrics());
  }
);

async function initializeWorkspace() {
  if (workspaceInitialized) return;
  workspaceInitialized = true;
  await loadState();
  await loadPlatformConfig().catch((error) => {
    ElMessage.error(error.message || "平台配置加载失败");
  });
  await nextTick();
  updateSessionListMetrics();
  scrollSessionIntoView(currentSessionId.value);
  scrollBottom();
  syncSendingState();
  recoverPendingResponses();
}

onMounted(() => {
  showMobileSidebar.value = false;
  syncRouteFromLocation();
  loadAuthSession().then(() => {
    if (!authUser.value) {
      if (currentPath.value === "/workspace" || currentPath.value === "/account") navigateTo("/", { replace: true });
      return;
    }
    if (currentPath.value === "/login" || currentPath.value === "/register") {
      void goWorkspace();
      return;
    }
    if (currentPath.value === "/") {
      void goWorkspace();
      return;
    }
    if (currentPath.value !== "/workspace") {
      return;
    }
    initializeWorkspace().then(() => {
    nextTick(() => {
      updateSessionListMetrics();
      scrollSessionIntoView(currentSessionId.value);
    });
    });
  });

  if (typeof window !== "undefined") {
    handleResize = () => {
      isMobileLayout.value = isMobileViewport();
      if (!isMobileLayout.value) showMobileSidebar.value = false;
      updateSessionListMetrics();
    };
    isMobileLayout.value = isMobileViewport();
    handleVisibilityChange = () => {
      if (!document.hidden) lastVisibilityResumeAt = Date.now();
      if (!document.hidden && supportsBackgroundResponses()) recoverPendingResponses();
    };
    handleOnline = () => {
      if (supportsBackgroundResponses()) recoverPendingResponses();
    };
    handlePageHide = () => {
      void saveAll();
    };
    handlePopState = () => {
      syncRouteFromLocation();
      if (!authUser.value && (currentPath.value === "/workspace" || currentPath.value === "/account")) {
        navigateTo("/", { replace: true });
        return;
      }
      if (authUser.value && currentPath.value === "/workspace") void initializeWorkspace();
    };
    window.addEventListener("resize", handleResize);
    window.addEventListener("online", handleOnline);
    window.addEventListener("pagehide", handlePageHide);
    window.addEventListener("popstate", handlePopState);
    document.addEventListener("visibilitychange", handleVisibilityChange);
  }
});

onBeforeUnmount(() => {
  clearPendingResponseTimer();
  clearScheduledSave();
  void saveAll();
  if (typeof window !== "undefined" && scrollFrame !== null) {
    window.cancelAnimationFrame(scrollFrame);
    scrollFrame = null;
  }
  if (typeof window !== "undefined" && handleResize) {
    window.removeEventListener("resize", handleResize);
  }
  if (typeof window !== "undefined" && handleOnline) {
    window.removeEventListener("online", handleOnline);
  }
  if (typeof window !== "undefined" && handlePageHide) {
    window.removeEventListener("pagehide", handlePageHide);
  }
  if (typeof window !== "undefined" && handlePopState) {
    window.removeEventListener("popstate", handlePopState);
  }
  if (typeof document !== "undefined" && handleVisibilityChange) {
    document.removeEventListener("visibilitychange", handleVisibilityChange);
  }
});
</script>
