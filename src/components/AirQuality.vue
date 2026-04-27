<template>
  <div class="air-quality">
    <h3 class="air-title">空气质量</h3>
    <div class="air-main" :class="airQualityClass">
      <div class="air-aqi">
        <span class="aqi-value">{{ aqi }}</span>
        <span class="aqi-label">AQI</span>
      </div>
      <div class="air-category">
        <span class="category-text">{{ category }}</span>
        <span class="primary-text" v-if="primary">首要污染物: {{ primary }}</span>
      </div>
    </div>
    
    <div class="air-details">
      <div class="air-detail-item">
        <span class="detail-label">PM2.5</span>
        <span class="detail-value">{{ pm2p5 }}μg/m³</span>
      </div>
      <div class="air-detail-item">
        <span class="detail-label">PM10</span>
        <span class="detail-value">{{ pm10 }}μg/m³</span>
      </div>
      <div class="air-detail-item">
        <span class="detail-label">O₃</span>
        <span class="detail-value">{{ o3 }}μg/m³</span>
      </div>
      <div class="air-detail-item">
        <span class="detail-label">NO₂</span>
        <span class="detail-value">{{ no2 }}μg/m³</span>
      </div>
      <div class="air-detail-item">
        <span class="detail-label">SO₂</span>
        <span class="detail-value">{{ so2 }}μg/m³</span>
      </div>
      <div class="air-detail-item">
        <span class="detail-label">CO</span>
        <span class="detail-value">{{ co }}mg/m³</span>
      </div>
    </div>
  </div>
</template>

<script setup>
import { computed } from 'vue';

const props = defineProps({
  airData: {
    type: Object,
    default: () => ({})
  }
});

// 计算属性，从airData中提取所需的数据
const aqi = computed(() => props.airData.aqi || '--');
const category = computed(() => getAQICategory(Number(props.airData.aqi)));
const primary = computed(() => props.airData.primary || '');
const pm2p5 = computed(() => props.airData.pm2p5 || '--');
const pm10 = computed(() => props.airData.pm10 || '--');
const o3 = computed(() => props.airData.o3 || '--');
const no2 = computed(() => props.airData.no2 || '--');
const so2 = computed(() => props.airData.so2 || '--');
const co = computed(() => props.airData.co || '--');

// 根据AQI值获取空气质量类别
const getAQICategory = (aqiValue) => {
  if (!aqiValue || isNaN(aqiValue)) return '未知';
  
  if (aqiValue <= 50) return '优';
  if (aqiValue <= 100) return '良';
  if (aqiValue <= 150) return '轻度污染';
  if (aqiValue <= 200) return '中度污染';
  if (aqiValue <= 300) return '重度污染';
  return '严重污染';
};

// 根据AQI值获取空气质量类别对应的CSS类
const airQualityClass = computed(() => {
  const aqiValue = Number(props.airData.aqi);
  
  if (!aqiValue || isNaN(aqiValue)) return 'aqi-unknown';
  
  if (aqiValue <= 50) return 'aqi-good';
  if (aqiValue <= 100) return 'aqi-moderate';
  if (aqiValue <= 150) return 'aqi-light';
  if (aqiValue <= 200) return 'aqi-moderate-pollution';
  if (aqiValue <= 300) return 'aqi-severe';
  return 'aqi-hazardous';
});
</script>

<style scoped>
.air-quality {
  background: rgba(255, 255, 255, 0.1);
  backdrop-filter: blur(10px);
  border-radius: 16px;
  padding: 24px;
  margin-bottom: 24px;
  box-shadow: 0 8px 32px rgba(0, 0, 0, 0.1);
  color: white;
}

.air-title {
  font-size: 20px;
  font-weight: 600;
  margin: 0 0 20px 0;
  text-align: center;
}

.air-main {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 24px;
  margin-bottom: 20px;
  padding: 16px;
  border-radius: 12px;
}

.air-aqi {
  text-align: center;
}

.aqi-value {
  display: block;
  font-size: 48px;
  font-weight: 700;
  line-height: 1;
}

.aqi-label {
  display: block;
  font-size: 14px;
  opacity: 0.8;
  margin-top: 4px;
}

.air-category {
  text-align: center;
}

.category-text {
  display: block;
  font-size: 24px;
  font-weight: 600;
  margin-bottom: 8px;
}

.primary-text {
  display: block;
  font-size: 14px;
  opacity: 0.8;
}

.air-details {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(100px, 1fr));
  gap: 12px;
}

.air-detail-item {
  background: rgba(255, 255, 255, 0.05);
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

/* AQI 颜色类 */
.aqi-good {
  background: rgba(0, 228, 0, 0.2);
}

.aqi-moderate {
  background: rgba(255, 255, 0, 0.2);
}

.aqi-light {
  background: rgba(255, 126, 0, 0.2);
}

.aqi-moderate-pollution {
  background: rgba(255, 0, 0, 0.2);
}

.aqi-severe {
  background: rgba(153, 0, 76, 0.2);
}

.aqi-hazardous {
  background: rgba(126, 0, 35, 0.2);
}

.aqi-unknown {
  background: rgba(255, 255, 255, 0.1);
}

@media (max-width: 768px) {
  .air-quality {
    padding: 16px;
  }
  
  .air-main {
    flex-direction: column;
    gap: 16px;
  }
  
  .aqi-value {
    font-size: 36px;
  }
  
  .category-text {
    font-size: 20px;
  }
  
  .air-details {
    grid-template-columns: repeat(2, 1fr);
  }
}
</style>
