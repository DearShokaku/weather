<template>
  <div class="forecast-weather">
    <h3 class="forecast-title">未来7天预报</h3>
    <div class="forecast-container">
      <div 
        v-for="(day, index) in forecastData" 
        :key="index" 
        class="forecast-item"
      >
        <div class="forecast-day">{{ formatDay(day.fxDate) }}</div>
        <div class="forecast-icon">
          <WeatherIcon :weatherCode="day.iconDay" size="small" />
        </div>
        <div class="forecast-temp">
          <span class="temp-high">{{ day.tempMax }}°</span>
          <span class="temp-low">{{ day.tempMin }}°</span>
        </div>
        <div class="forecast-text">{{ day.textDay }}</div>
        <div class="forecast-wind">
          <span>{{ day.windDirDay }} {{ day.windScaleDay }}级</span>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { computed } from 'vue';
import WeatherIcon from './WeatherIcon.vue';

const props = defineProps({
  forecastData: {
    type: Array,
    default: () => []
  }
});

// 格式化日期，显示今天、明天等
const formatDay = (dateStr) => {
  if (!dateStr) return '--';
  
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  
  const targetDate = new Date(dateStr);
  targetDate.setHours(0, 0, 0, 0);
  
  const diffDays = Math.floor((targetDate - today) / (1000 * 60 * 60 * 24));
  
  if (diffDays === 0) {
    return '今天';
  } else if (diffDays === 1) {
    return '明天';
  } else if (diffDays === 2) {
    return '后天';
  } else {
    const weekDays = ['周日', '周一', '周二', '周三', '周四', '周五', '周六'];
    return weekDays[targetDate.getDay()];
  }
};
</script>

<style scoped>
.forecast-weather {
  background: rgba(255, 255, 255, 0.1);
  backdrop-filter: blur(10px);
  border-radius: 16px;
  padding: 24px;
  margin-bottom: 24px;
  box-shadow: 0 8px 32px rgba(0, 0, 0, 0.1);
  color: white;
}

.forecast-title {
  font-size: 20px;
  font-weight: 600;
  margin: 0 0 20px 0;
  text-align: center;
}

.forecast-container {
  display: flex;
  justify-content: space-between;
  overflow-x: auto;
  gap: 16px;
  padding-bottom: 8px;
}

.forecast-item {
  flex: 1;
  min-width: 100px;
  background: rgba(255, 255, 255, 0.05);
  border-radius: 12px;
  padding: 16px;
  text-align: center;
  transition: transform 0.3s ease, background 0.3s ease;
}

.forecast-item:hover {
  background: rgba(255, 255, 255, 0.1);
  transform: translateY(-4px);
}

.forecast-day {
  font-size: 16px;
  font-weight: 600;
  margin-bottom: 8px 0;
}

.forecast-icon {
  margin: 8px 0;
  display: flex;
  justify-content: center;
}

.forecast-temp {
  margin: 8px 0;
}

.temp-high {
  font-size: 18px;
  font-weight: 600;
  margin-right: 8px;
}

.temp-low {
  font-size: 16px;
  opacity: 0.7;
}

.forecast-text {
  font-size: 14px;
  margin: 8px 0;
  opacity: 0.9;
}

.forecast-wind {
  font-size: 12px;
  opacity: 0.7;
}

@media (max-width: 768px) {
  .forecast-weather {
    padding: 16px;
  }
  
  .forecast-container {
    flex-wrap: nowrap;
  }
  
  .forecast-item {
    min-width: 80px;
    padding: 12px;
  }
  
  .forecast-day {
    font-size: 14px;
  }
  
  .temp-high {
    font-size: 16px;
  }
  
  .temp-low {
    font-size: 14px;
  }
}
</style>
