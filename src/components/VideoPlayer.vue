<script setup>
defineProps({
  videoId: {},
});
</script>

<template>
  <div
    class="w-full aspect-video overflow-hidden rounded-xl border border-white/10 bg-black/50"
  >
    <iframe
      v-if="videoId"
      :key="videoId"
      class="size-full"
      :src="`https://www.youtube-nocookie.com/embed/${videoId}?rel=0&modestbranding=1&playsinline=1`"
      allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
      allowfullscreen
      frameborder="0"
    />
    <div
      v-else
      class="flex size-full items-center justify-center text-sm text-mainText/70"
    >
      Video indisponivel.
    </div>
  </div>
</template>
