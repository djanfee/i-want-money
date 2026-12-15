<script setup lang="ts">
import { RouterLink, RouterView } from 'vue-router'
import AnnouncementBar from './components/AnnouncementBar.vue'
</script>

<template>
  <div class="app">
    <header class="app-header">
      <nav class="navbar">
        <div class="navbar__inner">
          <span class="navbar__brand">MONEY DADY</span>
          <div class="navbar__links">
            <RouterLink to="/" class="navbar__link">首页</RouterLink>
            <RouterLink to="/set-balance" class="navbar__link">设置余额</RouterLink>
            <RouterLink to="/set-rtp" class="navbar__link">设置 RTP</RouterLink>
            <RouterLink to="/query-rtp" class="navbar__link">查询 RTP</RouterLink>
          </div>
        </div>
      </nav>
      <AnnouncementBar />
    </header>
    <div class="app-body">
      <RouterView />
    </div>
  </div>
</template>

<style scoped>
.app {
  min-height: 100vh;
  display: flex;
  flex-direction: column;
}

.app-header {
  position: sticky;
  top: 0;
  z-index: 100;
}

.app-body {
  flex: 1;
  display: flex;
  flex-direction: column;
}

.navbar {
  height: 56px;
  background: rgba(255, 255, 255, 0.95);
  backdrop-filter: blur(8px);
  border-bottom: 1px solid #e5e7eb;
  box-shadow: 0 1px 4px rgba(0, 0, 0, 0.06);
}

.navbar__inner {
  max-width: 1200px;
  margin: 0 auto;
  height: 100%;
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 0 24px;
}

.navbar__brand {
  font-size: 18px;
  font-weight: 700;
  background: linear-gradient(135deg, #6366f1, #ec4899);
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
  background-clip: text;
}

.navbar__links {
  display: flex;
  gap: 8px;
}

.navbar__link {
  padding: 6px 16px;
  border-radius: 8px;
  font-size: 14px;
  font-weight: 500;
  color: #4b5563;
  text-decoration: none;
  transition:
    background 0.15s,
    color 0.15s;
}

.navbar__link:hover {
  background: #f3f4f6;
  color: #6366f1;
}

.navbar__link.router-link-active {
  background: #ede9fe;
  color: #6d28d9;
}
@media (max-width: 560px) {
  .navbar {
    height: auto;
  }

  .navbar__inner {
    flex-direction: column;
    padding: 6px;
  }

  .navbar__links {
    flex-wrap: wrap;
    justify-content: center;
    gap: 2px;
  }

  .navbar__link {
    padding: 6px;
  }
}
</style>
