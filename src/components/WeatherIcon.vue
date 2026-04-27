<template>
  <div class="weather-icon" :class="iconClass">
    <svg v-if="weatherType === 'sunny'" viewBox="0 0 100 100" class="sun-icon">
      <circle cx="50" cy="50" r="20" fill="#FFD700" />
      <g v-for="i in 8" :key="i" class="sun-ray">
        <line 
          :x1="50 + 30 * Math.cos((i - 1) * Math.PI / 4)" 
          :y1="50 + 30 * Math.sin((i - 1) * Math.PI / 4)" 
          :x2="50 + 45 * Math.cos((i - 1) * Math.PI / 4)" 
          :y2="50 + 45 * Math.sin((i - 1) * Math.PI / 4)" 
          stroke="#FFD700" 
          stroke-width="3" 
          stroke-linecap="round" 
        />
      </g>
    </svg>
    
    <svg v-else-if="weatherType === 'cloudy'" viewBox="0 0 100 100" class="cloud-icon">
      <circle cx="30" cy="60" r="20" fill="#D0D0D0" />
      <circle cx="50" cy="55" r="25" fill="#E0E0E0" />
      <circle cx="70" cy="60" r="20" fill="#D0D0D0" />
      <rect x="20" y="55" width="60" height="20" rx="10" fill="#E0E0E0" />
    </svg>
    
    <svg v-else-if="weatherType === 'rainy'" viewBox="0 0 100 100" class="rain-icon">
      <circle cx="30" cy="40" r="20" fill="#A0C4FF" />
      <circle cx="50" cy="35" r="25" fill="#B0D4FF" />
      <circle cx="70" cy="40" r="20" fill="#A0C4FF" />
      <rect x="20" y="35" width="60" height="20" rx="10" fill="#B0D4FF" />
      <g class="rain-drops">
        <line x1="30" y1="65" x2="30" y2="80" stroke="#4A90E2" stroke-width="2" stroke-linecap="round" />
        <line x1="50" y1="70" x2="50" y2="85" stroke="#4A90E2" stroke-width="2" stroke-linecap="round" />
        <line x1="70" y1="65" x2="70" y2="80" stroke="#4A90E2" stroke-width="2" stroke-linecap="round" />
      </g>
    </svg>
    
    <svg v-else-if="weatherType === 'snowy'" viewBox="0 0 100 100" class="snow-icon">
      <circle cx="30" cy="40" r="20" fill="#E0E0E0" />
      <circle cx="50" cy="35" r="25" fill="#F0F0F0" />
      <circle cx="70" cy="40" r="20" fill="#E0E0E0" />
      <rect x="20" y="35" width="60" height="20" rx="10" fill="#F0F0F0" />
      <g class="snow-flakes">
        <circle cx="30" cy="70" r="3" fill="#FFFFFF" />
        <circle cx="50" cy="75" r="3" fill="#FFFFFF" />
        <circle cx="70" cy="70" r="3" fill="#FFFFFF" />
        <circle cx="40" cy="80" r="2" fill="#FFFFFF" />
        <circle cx="60" cy="85" r="2" fill="#FFFFFF" />
      </g>
    </svg>
    
    <svg v-else viewBox="0 0 100 100" class="default-icon">
      <circle cx="50" cy="50" r="20" fill="#888888" />
      <text x="50" y="55" text-anchor="middle" fill="#FFFFFF" font-size="20">?</text>
    </svg>
  </div>
</template>

<script setup>
import { computed } from 'vue';

const props = defineProps({
  weatherCode: {
    type: [Number, String],
    default: 100 // 默认晴天
  },
  size: {
    type: String,
    default: 'medium' // small, medium, large
  }
});

// 根据天气代码判断天气类型
const weatherType = computed(() => {
  const code = Number(props.weatherCode);
  
  // 晴天
  if (code === 100) return 'sunny';
  
  // 多云
  if (code >= 101 && code <= 104) return 'cloudy';
  
  // 雨天
  if ((code >= 300 && code <= 399) || (code >= 406 && code <= 407)) return 'rainy';
  
  // 雪天
  if (code >= 400 && code <= 405) return 'snowy';
  
  // 默认
  return 'sunny';
});

// 图标大小类
const iconClass = computed(() => {
  return `icon-${props.size}`;
});
</script>

<style scoped>
.weather-icon {
  display: inline-block;
}

.sun-icon, .cloud-icon, .rain-icon, .snow-icon, .default-icon {
  width: 100%;
  height: 100%;
}

.icon-small {
  width: 40px;
  height: 40px;
}

.icon-medium {
  width: 80px;
  height: 80px;
}

.icon-large {
  width: 120px;
  height: 120px;
}

/* 动画效果 */
.sun-ray {
  transform-origin: center;
  animation: rotate 20s linear infinite;
}

@keyframes rotate {
  from { transform: rotate(0deg); }
  to { transform: rotate(360deg); }
}

.rain-drops line {
  animation: rain-fall 1s linear infinite;
}

.rain-drops line:nth-child(1) {
  animation-delay: 0s;
}

.rain-drops line:nth-child(2) {
  animation-delay: 0.3s;
}

.rain-drops line:nth-child(3) {
  animation-delay: 0.6s;
}

@keyframes rain-fall {
  0% {
    opacity: 0;
    transform: translateY(-10px);
  }
  50% {
    opacity: 1;
  }
  100% {
    opacity: 0;
    transform: translateY(10px);
  }
}

.snow-flakes circle {
  animation: snow-fall 2s ease-in-out infinite;
}

.snow-flakes circle:nth-child(1) {
  animation-delay: 0s;
}

.snow-flakes circle:nth-child(2) {
  animation-delay: 0.5s;
}

.snow-flakes circle:nth-child(3) {
  animation-delay: 1s;
}

.snow-flakes circle:nth-child(4) {
  animation-delay: 1.5s;
}

.snow-flakes circle:nth-child(5) {
  animation-delay: 2s;
}

@keyframes snow-fall {
  0% {
    opacity: 0;
    transform: translateY(-5px) translateX(0);
  }
  50% {
    opacity: 1;
  }
  100% {
    opacity: 0;
    transform: translateY(15px) translateX(5px);
  }
}
</style>
