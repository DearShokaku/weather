<template>
  <div class="city-search">
    <div class="search-container">
      <input 
        type="text" 
        v-model="searchQuery" 
        placeholder="搜索城市..." 
        class="search-input"
        @keyup.enter="handleSearch"
        @focus="showSuggestions"
        @blur="hideSuggestions"
      />
      <button class="search-button" @click="handleSearch">
        <svg class="search-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
          <circle cx="11" cy="11" r="8"></circle>
          <line x1="21" y1="21" x2="16.65" y2="16.65"></line>
        </svg>
      </button>
      
      <button 
        v-if="!isLocating" 
        class="location-button" 
        @click="handleLocate"
        title="使用当前位置"
      >
        <svg class="location-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
          <path d="M12 2C8.13 2 5 5.13 5 9c0 5.25 7 13 7 13s7-7.75 7-13c0-3.87-3.13-7-7-7z"></path>
          <circle cx="12" cy="9" r="2.5"></circle>
        </svg>
      </button>
      
      <div v-else class="locating-indicator">
        <svg class="loading-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
          <circle cx="12" cy="12" r="10"></circle>
          <path d="M4 12a8 8 0 018-8"></path>
        </svg>
        定位中...
      </div>
    </div>
    
    <div 
      v-if="showSuggestionsList && suggestions.length > 0" 
      class="suggestions-dropdown"
    >
      <div 
        v-for="(city, index) in suggestions" 
        :key="index" 
        class="suggestion-item"
        @mousedown="selectCity(city)"
      >
        <div class="city-name">{{ city.name }}</div>
        <div class="city-info">{{ city.adm1 }}, {{ city.country }}</div>
      </div>
    </div>
    
    <div v-if="errorMessage" class="error-message">
      {{ errorMessage }}
    </div>
  </div>
</template>

<script setup>
import { ref, watch } from 'vue';
import { searchCity, getLocationByIP } from '../services/weatherService';

const emit = defineEmits(['citySelected', 'locationFound', 'error']);

const searchQuery = ref('');
const suggestions = ref([]);
const showSuggestionsList = ref(false);
const isLocating = ref(false);
const errorMessage = ref('');

// 简单的防抖函数实现
const debounce = (func, wait) => {
  let timeout;
  return function executedFunction(...args) {
    const later = () => {
      clearTimeout(timeout);
      func(...args);
    };
    clearTimeout(timeout);
    timeout = setTimeout(later, wait);
  };
};

// 防抖搜索
const debouncedSearch = debounce(async (query) => {
  if (query.length < 2) {
    suggestions.value = [];
    return;
  }
  
  try {
    const result = await searchCity(query);
    if (result.code === '200' && result.location) {
      suggestions.value = result.location;
    } else {
      suggestions.value = [];
    }
  } catch (error) {
    console.error('搜索城市失败:', error);
    suggestions.value = [];
  }
}, 300);

// 监听搜索框输入变化
watch(searchQuery, (newValue) => {
  debouncedSearch(newValue);
  errorMessage.value = '';
});

const showSuggestions = () => {
  if (suggestions.value.length > 0) {
    showSuggestionsList.value = true;
  }
};

const hideSuggestions = () => {
  setTimeout(() => {
    showSuggestionsList.value = false;
  }, 200);
};

const handleSearch = () => {
  if (suggestions.value.length > 0) {
    selectCity(suggestions.value[0]);
  } else if (searchQuery.value.trim()) {
    errorMessage.value = '未找到该城市，请尝试其他关键词';
  }
};

const selectCity = (city) => {
  searchQuery.value = city.name;
  suggestions.value = [];
  showSuggestionsList.value = false;
  emit('citySelected', city);
};

const handleLocate = async () => {
  isLocating.value = true;
  errorMessage.value = '';
  
  try {
    const location = await getLocationByIP();
    emit('locationFound', location);
    searchQuery.value = location.city || '当前位置';
  } catch (error) {
    console.error('定位失败:', error);
    errorMessage.value = '定位失败，请手动搜索城市';
    emit('error', error);
  } finally {
    isLocating.value = false;
  }
};
</script>

<style scoped>
.city-search {
  margin-bottom: 24px;
  position: relative;
}

.search-container {
  display: flex;
  gap: 8px;
  position: relative;
}

.search-input {
  flex: 1;
  padding: 12px 16px;
  border: none;
  border-radius: 8px;
  background: rgba(255, 255, 255, 0.9);
  font-size: 16px;
  color: #333;
  outline: none;
  transition: background 0.3s ease, box-shadow 0.3s ease;
}

.search-input::placeholder {
  color: #999;
}

.search-input:focus {
  background: rgba(255, 255, 255, 1);
  box-shadow: 0 0 0 3px rgba(255, 255, 255, 0.3);
}

.search-button, .location-button {
  padding: 12px 16px;
  border: none;
  border-radius: 8px;
  background: rgba(255, 255, 255, 0.9);
  color: #333;
  cursor: pointer;
  transition: background 0.3s ease, transform 0.2s ease;
}

.search-button:hover, .location-button:hover {
  background: rgba(255, 255, 255, 1);
  transform: translateY(-1px);
}

.search-button:active, .location-button:active {
  transform: translateY(0);
}

.search-icon, .location-icon {
  width: 20px;
  height: 20px;
}

.locating-indicator {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 12px 16px;
  border-radius: 8px;
  background: rgba(255, 255, 255, 0.9);
  color: #333;
  font-size: 14px;
}

.loading-icon {
  width: 20px;
  height: 20px;
  animation: spin 1s linear infinite;
}

@keyframes spin {
  from { transform: rotate(0deg); }
  to { transform: rotate(360deg); }
}

.suggestions-dropdown {
  position: absolute;
  top: 100%;
  left: 0;
  right: 0;
  margin-top: 8px;
  background: rgba(255, 255, 255, 0.95);
  border-radius: 8px;
  box-shadow: 0 4px 20px rgba(0, 0, 0, 0.1);
  z-index: 100;
  max-height: 300px;
  overflow-y: auto;
}

.suggestion-item {
  padding: 12px 16px;
  cursor: pointer;
  transition: background 0.2s ease;
}

.suggestion-item:hover {
  background: rgba(0, 0, 0, 0.05);
}

.city-name {
  font-size: 16px;
  font-weight: 600;
  color: #333;
}

.city-info {
  font-size: 12px;
  color: #666;
  margin-top: 2px;
}

.error-message {
  margin-top: 8px;
  padding: 8px 12px;
  background: rgba(255, 0, 0, 0.1);
  border-radius: 4px;
  color: #ff4444;
  font-size: 14px;
}

@media (max-width: 768px) {
  .search-container {
    flex-direction: column;
  }
  
  .search-button, .location-button, .locating-indicator {
    justify-content: center;
  }
}
</style>
