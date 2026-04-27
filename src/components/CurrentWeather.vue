<template>
  <div class="current-weather">
    <div class="location-info">
      <h2>{{ location }}</h2>
      <p class="update-time">更新时间: {{ formatTime(updateTime) }}</p>
    </div>
    
    <div class="weather-main">
      <WeatherIcon :weatherCode="weatherCode" size="large" />
      <div class="temperature">
        <span class="temp-value">{{ temp }}</span>
        <span class="temp-unit">°C</span>
      </div>
    </div>
    
    <div class="weather-details">
      <p class="weather-text">{{ text }}</p>
      <div class="detail-grid">
        <div class="detail-item">
          <span class="detail-label">体感温度</span>
          <span class="detail-value">{{ feelsLike }}°C</span>
        </div>
        <div class="detail-item">
          <span class="detail-label">湿度</span>
          <span class="detail-value">{{ humidity }}%</span>
        </div>
        <div class="detail-item">
          <span class="detail-label">风向</span>
          <span class="detail-value">{{ windDir }}</span>
        </div>
        <div class="detail-item">
          <span class="detail-label">风速</span>
          <span class="detail-value">{{ windSpeed }}km/h</span>
        </div>
        <div class="detail-item">
          <span class="detail-label">气压</span>
          <span class="detail-value">{{ pressure }}hPa</span>
        </div>
        <div class="detail-item">
          <span class="detail-label">能见度</span>
          <span class="detail-value">{{ vis }}km</span>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { computed } from 'vue';
import WeatherIcon from './WeatherIcon.vue';

const props = defineProps({
  weatherData: {
    type: Object,
    default: () => ({})
  },
  location: {
    type: String,
    default: '未知'
  }
});

// 计算属性，从weatherData中提取所需的数据
const updateTime = computed(() => props.weatherData.obsTime || '');
const temp = computed(() => props.weatherData.temp || '--');
const feelsLike = computed(() => props.weatherData.feelsLike || '--');
const text = computed(() => props.weatherData.text || '未知');
const weatherCode = computed(() => props.weatherData.icon || 100);
const windDir = computed(() => props.weatherData.windDir || '未知');
const windSpeed = computed(() => props.weatherData.windSpeed || '--');
const humidity = computed(() => props.weatherData.humidity || '--');
const pressure = computed(() => props.weatherData.pressure || '--');
const vis = computed(() => props.weatherData.vis || '--');

// 格式化时间
const formatTime = (timeStr) => {
  if (!timeStr) return '--';
  const date = new Date(timeStr);
  return date.toLocaleString('zh-CN', {
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit'
  });
};
</script>

<style scoped>
.current-weather {
  background: rgba(255, 255, 255, 0.1);
  backdrop-filter: blur(10px);
  border-radius: 16px;
  padding: 24px;
  margin-bottom: 24px;
  box-shadow: 0 8px 32px rgba(0, 0, 0, 0.1);
  color: white;
}

.location-info {
  margin-bottom: 20px;
  text-align: center;
}

.location-info h2 {
  font-size: 28px;
  font-weight: 600;
  margin: 0 0 8px 0;
}

.update-time {
  font-size: 14px;
  opacity: 0.8;
  margin: 0;
}

.weather-main {
  display: flex;
  align-items: center;
  justify-content: center;
  margin-bottom: 20px;
  gap: 20px;
}

.temperature {
  display: flex;
  align-items: flex-start;
}

.temp-value {
  font-size: 72px;
  font-weight: 300;
  line-height: 1;
}

.temp-unit {
  font-size: 32px;
  margin-top: 8px;
  font-weight: 300;
}

.weather-details {
  text-align: center;
}

.weather-text {
  font-size: 24px;
  margin: 0 0 20px 0;
  font-weight: 500;
}

.detail-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(120px, 1fr));
  gap: 16px;
}

.detail-item {
  background: rgba(255, 255, 255, 0.1);
  border-radius: 8px;
  padding: 12px;
  text-align: center;
}

.detail-label {
  display: block;
  font-size: 12px;
  opacity: 0.8;
  margin-bottom: 4px;
}

.detail-value {
  display: block;
  font-size: 16px;
  font-weight: 600;
}

@media (max-width: 768px) {
  .current-weather {
    padding: 16px;
  }
  
  .weather-main {
    flex-direction: column;
    gap: 10px;
  }
  
  .temp-value {
    font-size: 56px;
  }
  
  .detail-grid {
    grid-template-columns: repeat(2, 1fr);
  }
}
</style>
