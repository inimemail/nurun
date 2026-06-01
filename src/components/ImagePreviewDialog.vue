<template>
  <el-dialog
    :model-value="modelValue"
    class="image-preview-dialog"
    width="min(920px, calc(100vw - 32px))"
    destroy-on-close
    align-center
    @update:model-value="emit('update:modelValue', $event)"
  >
    <div v-if="attachment?.dataUrl" class="image-preview-body">
      <button
        type="button"
        class="image-preview-close"
        :aria-label="t('closePreview')"
        :title="t('closePreview')"
        @click="emit('update:modelValue', false)"
      >
        <svg viewBox="0 0 24 24" aria-hidden="true">
          <path
            d="M7 7l10 10M17 7 7 17"
            fill="none"
            stroke="currentColor"
            stroke-linecap="round"
            stroke-width="2"
          />
        </svg>
      </button>
      <img
        :src="attachment.dataUrl"
        :alt="attachment.name"
        class="image-preview-full"
      />
      <div class="image-preview-caption">
        <span>{{ attachment.name }}</span>
        <span>{{ formatBytes(attachment.size) }}</span>
      </div>
    </div>
  </el-dialog>
</template>

<script setup>
const props = defineProps({
  modelValue: { type: Boolean, default: false },
  attachment: { type: Object, default: null },
  formatBytes: { type: Function, required: true },
  translate: { type: Function, required: true }
});

const emit = defineEmits(["update:modelValue"]);

function t(key) {
  return props.translate(key);
}
</script>
