<script setup lang="ts">
import { computed, ref } from 'vue'
import { useI18n } from 'vue-i18n'
import { useWindowsStore } from '../../stores/useWindowsStore'
import { averageRating, getProjects, isFolder } from '../../utils/projects'
import Icon from '../ui/Icon.vue'

const props = defineProps<{ folderId?: string }>()

const { t, locale } = useI18n()
const windowsStore = useWindowsStore()

// Folder navigation happens inside the same window, like a file explorer
const currentFolderId = ref<string | null>(props.folderId ?? null)

const rootProjects = computed(() => getProjects(locale.value))
const currentFolder = computed(() =>
  currentFolderId.value ? rootProjects.value.find(p => p.id === currentFolderId.value && isFolder(p)) : undefined
)
const projects = computed<any[]>(() => currentFolder.value ? currentFolder.value.children : rootProjects.value)
const path = computed(() => currentFolder.value ? `C:\\Projects\\${currentFolder.value.name}\\` : 'C:\\Projects\\')

function ratingLabel(project: any): string | null {
  const rating = averageRating(project.id)
  return rating === null ? null : rating.toFixed(1)
}

function openItem(project: any) {
  if (isFolder(project)) {
    currentFolderId.value = project.id
    return
  }
  windowsStore.registerOrOpenWindow({
    appId: `projectViewer_${project.id}`,
    titleKey: project.name,
    skipTranslation: true,
    component: 'projectViewer',
    props: { project },
    width: 750,
    height: 550,
    icon: project.icon,
    allowMultiple: true
  })
}

function goUp() {
  currentFolderId.value = null
}
</script>

<template>
  <div class="h-full bg-[var(--window-bg)] text-[var(--window-title-text)] flex flex-col">
    <!-- Toolbar -->
    <div class="bg-black/5 dark:bg-white/5 border-b border-[var(--window-border)] p-2 flex items-center text-sm gap-2 select-none">
      <button
        v-if="currentFolder"
        type="button"
        class="flex items-center gap-1 px-2 py-0.5 rounded hover:bg-black/10 dark:hover:bg-white/10 focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent)] cursor-pointer"
        :aria-label="t('programs.archive.up')"
        :title="t('programs.archive.up')"
        data-testid="archive-up"
        @click="goUp"
      >
        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">
          <polyline points="15 18 9 12 15 6"></polyline>
        </svg>
        <span class="text-xs">{{ t('programs.archive.up') }}</span>
      </button>
      <Icon icon="icons/folder.svg" :size="18" />
      <span class="opacity-80 truncate">{{ path }}</span>
      <span class="ml-auto px-2 py-0.5 rounded text-xs" style="background: var(--secondary-subtle); color: var(--secondary);">{{ projects.length }}</span>
    </div>

    <!-- File Grid -->
    <div class="flex-1 p-4 overflow-y-auto flex flex-wrap content-start gap-4">
      <!-- Empty state -->
      <div v-if="projects.length === 0" class="w-full flex flex-col items-center justify-center py-16 opacity-40">
        <Icon icon="icons/folder.svg" :size="56" class="mb-4" />
        <p class="text-sm">{{ t('programs.archive.empty') }}</p>
      </div>
      <!-- Project / folder grid -->
      <div
        v-for="project in projects"
        :key="project.id"
        class="relative w-24 flex flex-col items-center gap-1 p-2 rounded-lg cursor-pointer group hover:-translate-y-0.5 hover:shadow-md transition-all focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent)]" style="background: var(--secondary-subtle);"
        role="button"
        tabindex="0"
        :title="project.name + (project.description ? ' — ' + project.description : '')"
        :aria-label="isFolder(project) ? `${t('programs.archive.folder')}: ${project.name}` : project.name"
        :data-testid="`archive-item-${project.id}`"
        @keydown.enter="openItem(project)"
        @keydown.space.prevent="openItem(project)"
        @click="openItem(project)"
      >
        <!-- Folder: folder icon with the project's icon as an emblem -->
        <div v-if="isFolder(project)" class="relative group-hover:scale-110 transition-transform">
          <Icon icon="icons/folder.svg" :size="48" />
          <span class="absolute -bottom-1 -right-1 rounded-md p-0.5 shadow-sm" style="background: var(--window-bg);">
            <Icon :icon="project.icon" :size="20" />
          </span>
        </div>
        <Icon v-else :icon="project.icon" :size="48" class="group-hover:scale-110 transition-transform" />

        <!-- Client rating badge -->
        <span
          v-if="ratingLabel(project)"
          class="absolute top-1 right-1 flex items-center gap-0.5 px-1 rounded text-[10px] font-bold leading-4 shadow-sm"
          style="background: var(--accent); color: #18181b;"
          :aria-label="t('programs.projectViewer.ratingAria', { rating: ratingLabel(project) })"
          :title="t('programs.projectViewer.ratingAria', { rating: ratingLabel(project) })"
        >★ {{ ratingLabel(project) }}</span>

        <span class="text-xs text-center leading-tight line-clamp-2 mt-1 break-words">
          {{ project.name }}
        </span>
      </div>
    </div>

    <!-- Status bar -->
    <div class="bg-black/5 dark:bg-white/5 border-t border-[var(--window-border)] px-3 py-1 text-xs opacity-70">
      {{ t('programs.archive.items', projects.length) }}
    </div>
  </div>
</template>
