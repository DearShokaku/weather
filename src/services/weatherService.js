import apiClient from './api';

// 和风天气API配置
// 注意：用户需要到 https://dev.qweather.com/ 注册并获取自己的API Key
const QWEATHER_API_KEY = 'YOUR_API_KEY_HERE'; // 请替换为您的和风天气API Key
const QWEATHER_BASE_URL = 'https://devapi.qweather.com/v7';

// IP定位服务配置
const IP_LOCATION_URL = 'https://ipapi.co/json/';

// 获取IP定位信息
export const getLocationByIP = async () => {
  try {
    const response = await apiClient.get(IP_LOCATION_URL);
    return {
      city: response.data.city,
      region: response.data.region,
      country: response.data.country_name,
      latitude: response.data.latitude,
      longitude: response.data.longitude,
    };
  } catch (error) {
    console.error('获取IP定位失败:', error);
    throw error;
  }
};

// 搜索城市信息
export const searchCity = async (cityName) => {
  try {
    const response = await apiClient.get(
      `${QWEATHER_BASE_URL}/city/lookup`,
      {
        params: {
          location: cityName,
          key: QWEATHER_API_KEY,
        },
      }
    );
    return response.data;
  } catch (error) {
    console.error('搜索城市失败:', error);
    throw error;
  }
};

// 获取实时天气
export const getCurrentWeather = async (locationId) => {
  try {
    const response = await apiClient.get(
      `${QWEATHER_BASE_URL}/weather/now`,
      {
        params: {
          location: locationId,
          key: QWEATHER_API_KEY,
        },
      }
    );
    return response.data;
  } catch (error) {
    console.error('获取实时天气失败:', error);
    throw error;
  }
};

// 获取7天天气预报
export const get7DayForecast = async (locationId) => {
  try {
    const response = await apiClient.get(
      `${QWEATHER_BASE_URL}/weather/7d`,
      {
        params: {
          location: locationId,
          key: QWEATHER_API_KEY,
        },
      }
    );
    return response.data;
  } catch (error) {
    console.error('获取7天天气预报失败:', error);
    throw error;
  }
};

// 获取空气质量
export const getAirQuality = async (locationId) => {
  try {
    const response = await apiClient.get(
      `${QWEATHER_BASE_URL}/air/now`,
      {
        params: {
          location: locationId,
          key: QWEATHER_API_KEY,
        },
      }
    );
    return response.data;
  } catch (error) {
    console.error('获取空气质量失败:', error);
    throw error;
  }
};

// 整合获取所有天气数据
export const getAllWeatherData = async (locationId) => {
  try {
    const [currentWeather, forecast, airQuality] = await Promise.all([
      getCurrentWeather(locationId),
      get7DayForecast(locationId),
      getAirQuality(locationId),
    ]);
    
    return {
      current: currentWeather,
      forecast: forecast,
      airQuality: airQuality,
    };
  } catch (error) {
    console.error('获取所有天气数据失败:', error);
    throw error;
  }
};
