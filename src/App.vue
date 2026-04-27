<script setup>
import { ref, computed, onMounted } from 'vue';
import CitySearch from './components/CitySearch.vue';
import CurrentWeather from './components/CurrentWeather.vue';
import ForecastWeather from './components/ForecastWeather.vue';
import AirQuality from './components/AirQuality.vue';
import { searchCity, getCurrentWeather, get7DayForecast, getAirQuality, getLocationByIP } from './services/weatherService';

// 状态管理
const currentCity = ref('');
const currentLocationId = ref('');
const currentWeather = ref({});
const forecastData = ref([]);
const airQuality = ref({});
const isLoading = ref(false);
const errorMessage = ref('');
const currentWeatherCode = ref(100); // 默认晴天

// 根据天气代码获取背景主题
const themeClass = computed(() => {
  const code = currentWeatherCode.value;
  
  // 晴天
  if (code === 100) return 'theme-sunny';
  
  // 多云/阴天
  if (code >= 101 && code <= 104) return 'theme-cloudy';
  
  // 雨天
  if ((code >= 300 && code <= 399) || (code >= 406 && code <= 407)) return 'theme-rainy';
  
  // 雪天
  if (code >= 400 && code <= 405) return 'theme-snowy';
  
  // 默认晴天
  return 'theme-sunny';
});

// 获取所有天气数据
const fetchAllWeatherData = async (locationId) => {
  isLoading.value = true;
  errorMessage.value = '';
  
  try {
    const results = await Promise.allSettled([
      getCurrentWeather(locationId),
      get7DayForecast(locationId),
      getAirQuality(locationId)
    ]);
    
    const currentResult = results[0];
    const forecastResult = results[1];
    const airQualityResult = results[2];
    
    if (currentResult.status === 'fulfilled') {
      const currentRes = currentResult.value;
      if (currentRes.code === '200' && currentRes.now) {
        currentWeather.value = currentRes.now;
        currentWeatherCode.value = Number(currentRes.now.icon);
      } else {
        throw new Error('获取实时天气失败');
      }
    } else {
      throw new Error('获取实时天气失败');
    }
    
    if (forecastResult.status === 'fulfilled') {
      const forecastRes = forecastResult.value;
      if (forecastRes.code === '200' && forecastRes.daily) {
        forecastData.value = forecastRes.daily;
      } else {
        throw new Error('获取天气预报失败');
      }
    } else {
      throw new Error('获取天气预报失败');
    }
    
    if (airQualityResult.status === 'fulfilled') {
      const airQualityRes = airQualityResult.value;
      if (airQualityRes.code === '200' && airQualityRes.now) {
        airQuality.value = airQualityRes.now;
      } else {
        console.warn('获取空气质量失败，API返回:', airQualityRes);
        airQuality.value = null;
      }
    } else {
      console.warn('获取空气质量失败:', airQualityResult.reason);
      airQuality.value = null;
    }
  } catch (error) {
    console.error('获取天气数据失败:', error);
    errorMessage.value = '获取天气数据失败，请稍后重试';
  } finally {
    isLoading.value = false;
  }
};

// 处理城市选择
const handleCitySelected = async (city) => {
  currentCity.value = `${city.name}, ${city.adm1}`;
  currentLocationId.value = city.id;
  await fetchAllWeatherData(city.id);
};

// 处理IP定位结果
const handleLocationFound = async (location) => {
  currentCity.value = `${location.city}, ${location.region}`;
  
  try {
    // 使用经纬度搜索城市
    const searchResult = await searchCity(`${location.latitude},${location.longitude}`);
    
    if (searchResult.code === '200' && searchResult.location && searchResult.location.length > 0) {
      const city = searchResult.location[0];
      currentLocationId.value = city.id;
      await fetchAllWeatherData(city.id);
    } else {
      throw new Error('未找到当前位置的天气信息');
    }
  } catch (error) {
    console.error('获取位置天气失败:', error);
    errorMessage.value = '获取当前位置天气失败，请手动搜索城市';
  }
};

// 处理定位错误
const handleLocationError = (error) => {
  console.error('定位错误:', error);
  errorMessage.value = '定位失败，请手动搜索城市';
};

// 组件挂载时尝试自动定位
onMounted(async () => {
  // 注释掉自动定位，因为需要API Key才能正常工作
  // 先显示提示信息，让用户知道需要配置API Key
  // errorMessage.value = '请先在 weatherService.js 中配置您的和风天气API Key，然后即可使用所有功能';
  // currentCity.value = '等待配置API Key';
  
  // 以下是完整功能的代码，配置API Key后可以取消注释
  try {
    const location = await getLocationByIP();
    await handleLocationFound(location);
  } catch (error) {
    console.error('自动定位失败:', error);
    errorMessage.value = '自动定位失败，请手动搜索城市';
  }
});
</script>

<template>
  <div class="app-container" :class="themeClass">
    <div class="background-effects">
      <!-- 背景效果元素 -->
      <div v-if="themeClass === 'theme-sunny'" class="sun-effect"></div>
      <div v-else-if="themeClass === 'theme-rainy'" class="rain-effect">
        <div v-for="i in 50" :key="i" class="rain-drop"></div>
      </div>
      <div v-else-if="themeClass === 'theme-snowy'" class="snow-effect">
        <div v-for="i in 30" :key="i" class="snow-flake"></div>
      </div>
    </div>
    
    <div class="main-content">
      <header class="app-header">
        <h1 class="app-title">天气预报看板</h1>
        <p class="app-subtitle">实时天气 · 7天预报 · 空气质量</p>
      </header>
      
      <CitySearch 
        @citySelected="handleCitySelected" 
        @locationFound="handleLocationFound"
        @error="handleLocationError"
      />
      
      <div v-if="errorMessage" class="error-banner">
        <svg class="error-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
          <circle cx="12" cy="12" r="10"></circle>
          <line x1="12" y1="8" x2="12" y2="12"></line>
          <line x1="12" y1="16" x2="12.01" y2="16"></line>
        </svg>
        {{ errorMessage }}
      </div>
      
      <div v-if="isLoading" class="loading-container">
        <div class="loading-spinner"></div>
        <p>加载中...</p>
      </div>
      
      <div v-else-if="Object.keys(currentWeather).length > 0" class="weather-content">
        <CurrentWeather 
          :weatherData="currentWeather" 
          :location="currentCity"
        />
        
        <div class="forecast-air-container" :class="{ 'only-forecast': !airQuality }">
          <ForecastWeather :forecastData="forecastData" />
          <AirQuality v-if="airQuality" :airData="airQuality" />
        </div>
      </div>
      
      <div v-else class="empty-state">
        <div class="empty-icon">
          <svg viewBox="0 0 100 100" fill="none" stroke="currentColor" stroke-width="2">
            <circle cx="50" cy="50" r="30" stroke-opacity="0.3"></circle>
            <path d="M50 20 V30 M50 70 V80 M20 50 H30 M70 50 H80" stroke-opacity="0.3"></path>
            <circle cx="50" cy="50" r="5" fill="currentColor" opacity="0.5"></circle>
          </svg>
        </div>
        <h3>搜索城市获取天气信息</h3>
        <p>输入城市名称或点击定位按钮获取当前位置天气</p>
      </div>
      
      <footer class="app-footer">
        <p>数据来源: 和风天气 | 基于Vue3 + Vite开发</p>
      </footer>
    </div>
  </div>
</template>

<style>
* {
  margin: 0;
  padding: 0;
  box-sizing: border-box;
}

body {
  font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, 'Helvetica Neue', Arial, sans-serif;
  overflow-x: hidden;
}

.app-container {
  min-height: 100vh;
  position: relative;
  overflow: hidden;
  transition: background 0.5s ease;
}

/* 主题样式 */
.theme-sunny {
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
}

.theme-cloudy {
  background: linear-gradient(135deg, #4b6cb7 0%, #182848 100%);
}

.theme-rainy {
  background: linear-gradient(135deg, #1e3c72 0%, #2a5298 100%);
}

.theme-snowy {
  background: linear-gradient(135deg, #e0eafc 0%, #cfdef3 100%);
}

/* 背景效果 */
.background-effects {
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  pointer-events: none;
  z-index: 0;
}

.sun-effect {
  position: absolute;
  top: -50px;
  right: -50px;
  width: 300px;
  height: 300px;
  background: radial-gradient(circle, rgba(255, 215, 0, 0.3) 0%, transparent 70%);
  border-radius: 50%;
  animation: pulse 4s ease-in-out infinite;
}

@keyframes pulse {
  0%, 100% {
    transform: scale(1);
    opacity: 0.8;
  }
  50% {
    transform: scale(1.1);
    opacity: 1;
  }
}

.rain-effect {
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
}

.rain-drop {
  position: absolute;
  width: 2px;
  height: 20px;
  background: linear-gradient(to bottom, transparent, rgba(255, 255, 255, 0.3));
  animation: rain-fall 1s linear infinite;
}

@keyframes rain-fall {
  0% {
    transform: translateY(-100px);
    opacity: 0;
  }
  10% {
    opacity: 1;
  }
  90% {
    opacity: 1;
  }
  100% {
    transform: translateY(100vh);
    opacity: 0;
  }
}

.snow-effect {
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
}

.snow-flake {
  position: absolute;
  width: 8px;
  height: 8px;
  background: rgba(255, 255, 255, 0.8);
  border-radius: 50%;
  animation: snow-fall 5s ease-in-out infinite;
}

@keyframes snow-fall {
  0% {
    transform: translateY(-50px) rotate(0deg);
    opacity: 0;
  }
  10% {
    opacity: 1;
  }
  90% {
    opacity: 1;
  }
  100% {
    transform: translateY(100vh) rotate(360deg);
    opacity: 0;
  }
}

/* 主内容区域 */
.main-content {
  position: relative;
  z-index: 1;
  max-width: 1200px;
  margin: 0 auto;
  padding: 24px;
}

/* 头部样式 */
.app-header {
  text-align: center;
  margin-bottom: 32px;
  color: white;
}

.theme-snowy .app-header {
  color: #333;
}

.app-title {
  font-size: 36px;
  font-weight: 700;
  margin-bottom: 8px;
  text-shadow: 0 2px 10px rgba(0, 0, 0, 0.2);
}

.theme-snowy .app-title {
  text-shadow: 0 2px 10px rgba(255, 255, 255, 0.5);
}

.app-subtitle {
  font-size: 16px;
  opacity: 0.9;
  font-weight: 400;
}

/* 错误提示 */
.error-banner {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 12px 16px;
  background: rgba(255, 255, 255, 0.9);
  border-radius: 8px;
  margin-bottom: 24px;
  color: #ff4444;
  font-size: 14px;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.1);
}

.error-icon {
  width: 20px;
  height: 20px;
  flex-shrink: 0;
}

/* 加载状态 */
.loading-container {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: 60px 24px;
  color: white;
}

.theme-snowy .loading-container {
  color: #333;
}

.loading-spinner {
  width: 50px;
  height: 50px;
  border: 3px solid rgba(255, 255, 255, 0.3);
  border-top-color: white;
  border-radius: 50%;
  animation: spin 1s linear infinite;
  margin-bottom: 16px;
}

.theme-snowy .loading-spinner {
  border-color: rgba(0, 0, 0, 0.1);
  border-top-color: #333;
}

@keyframes spin {
  to {
    transform: rotate(360deg);
  }
}

/* 天气内容区域 */
.weather-content {
  animation: fadeIn 0.5s ease;
}

@keyframes fadeIn {
  from {
    opacity: 0;
    transform: translateY(20px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
}

.forecast-air-container {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 24px;
}

.forecast-air-container.only-forecast {
  grid-template-columns: 1fr;
}

/* 空状态 */
.empty-state {
  text-align: center;
  padding: 60px 24px;
  color: white;
}

.theme-snowy .empty-state {
  color: #333;
}

.empty-icon {
  width: 120px;
  height: 120px;
  margin: 0 auto 24px;
  opacity: 0.7;
}

.empty-state h3 {
  font-size: 24px;
  margin-bottom: 12px;
  font-weight: 600;
}

.empty-state p {
  font-size: 16px;
  opacity: 0.9;
}

/* 页脚 */
.app-footer {
  text-align: center;
  margin-top: 48px;
  padding-top: 24px;
  border-top: 1px solid rgba(255, 255, 255, 0.2);
  color: white;
  font-size: 14px;
  opacity: 0.7;
}

.theme-snowy .app-footer {
  color: #333;
  border-top-color: rgba(0, 0, 0, 0.1);
}

/* 响应式样式 */
@media (max-width: 768px) {
  .main-content {
    padding: 16px;
  }
  
  .app-title {
    font-size: 28px;
  }
  
  .app-subtitle {
    font-size: 14px;
  }
  
  .forecast-air-container {
    grid-template-columns: 1fr;
    gap: 16px;
  }
  
  .empty-state {
    padding: 40px 16px;
  }
  
  .empty-icon {
    width: 100px;
    height: 100px;
  }
  
  .empty-state h3 {
    font-size: 20px;
  }
  
  .empty-state p {
    font-size: 14px;
  }
}
</style>
