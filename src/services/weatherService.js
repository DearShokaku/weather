import apiClient from './api';

const QWEATHER_API_KEY = '79c1984c7d27446b90b0d68e33f01634';
const QWEATHER_API_HOST = 'https://j6759h6e48.re.qweatherapi.com';

const DEBUG_MODE = true;

const AUTH_MODE = {
  API_KEY: 'api_key',
  JWT: 'jwt',
};

let currentAuthMode = AUTH_MODE.API_KEY;
let customJWT = null;

export const setAuthMode = (mode) => {
  currentAuthMode = mode;
};

export const setCustomJWT = (jwt) => {
  customJWT = jwt;
  currentAuthMode = AUTH_MODE.JWT;
};

const getAuthHeaders = () => {
  if (currentAuthMode === AUTH_MODE.JWT && customJWT) {
    if (DEBUG_MODE) console.log('使用JWT验证');
    return {
      'Authorization': `Bearer ${customJWT}`,
      'Accept-Encoding': 'gzip',
    };
  }
  
  if (DEBUG_MODE) console.log('使用API KEY验证');
  return {
    'X-QW-Api-Key': QWEATHER_API_KEY,
    'Accept-Encoding': 'gzip',
  };
};

export const getLocationByIP = async () => {
  try {
    if (DEBUG_MODE) console.log('开始获取IP定位信息...');
    
    const ipServices = [
      'https://ipapi.co/json/',
      'https://ip-api.com/json/',
    ];
    
    let response = null;
    
    for (const service of ipServices) {
      if (DEBUG_MODE) console.log(`尝试IP定位服务: ${service}`);
      
      try {
        response = await apiClient.get(service);
        
        if (DEBUG_MODE) console.log('IP定位响应:', response.data);
        
        if (response.data) {
          if (response.data.city && response.data.latitude && response.data.longitude) {
            return {
              city: response.data.city,
              region: response.data.region,
              country: response.data.country_name,
              latitude: response.data.latitude,
              longitude: response.data.longitude,
            };
          }
          if (response.data.city && response.data.lat && response.data.lon) {
            return {
              city: response.data.city,
              region: response.data.regionName,
              country: response.data.country,
              latitude: response.data.lat,
              longitude: response.data.lon,
            };
          }
        }
      } catch (err) {
        if (DEBUG_MODE) console.log(`IP定位服务 ${service} 失败:`, err.message);
        continue;
      }
    }
    
    console.warn('所有IP定位服务都失败了，返回默认值');
    return {
      city: '北京',
      region: '北京市',
      country: '中国',
      latitude: 39.9042,
      longitude: 116.4074,
    };
  } catch (error) {
    console.error('获取IP定位失败:', error);
    return {
      city: '北京',
      region: '北京市',
      country: '中国',
      latitude: 39.9042,
      longitude: 116.4074,
    };
  }
};

export const searchCity = async (location) => {
  try {
    if (DEBUG_MODE) console.log(`搜索城市/位置: ${location}`);
    
    const headers = getAuthHeaders();
    
    if (DEBUG_MODE) console.log('请求头:', headers);
    
    const apiConfigs = [
      {
        url: '/qweather/geo/v2/city/lookup',
        description: '通过Vite代理访问和风天气API',
      },
      {
        url: `${QWEATHER_API_HOST}/geo/v2/city/lookup`,
        description: '直接访问和风天气API（备用）',
      },
    ];
    
    let response = null;
    let lastError = null;
    
    for (const config of apiConfigs) {
      if (DEBUG_MODE) console.log(`尝试: ${config.description}, URL: ${config.url}`);
      
      try {
        response = await apiClient.get(config.url, {
          params: {
            location: location,
          },
          headers: headers,
        });
        
        if (DEBUG_MODE) console.log('响应状态:', response.status);
        if (DEBUG_MODE) console.log('响应数据:', response.data);
        
        if (response.data && response.data.code === '200') {
          if (DEBUG_MODE) console.log(`成功: ${config.description}`);
          return response.data;
        } else if (response.data && response.data.code) {
          lastError = `API返回错误码: ${response.data.code}`;
          if (DEBUG_MODE) console.log(`API返回错误码: ${response.data.code}`);
        }
      } catch (err) {
        if (DEBUG_MODE) {
          console.log(`请求失败: ${config.description}`, err.message);
          if (err.response) {
            console.log('错误响应状态:', err.response.status);
            console.log('错误响应数据:', err.response.data);
            console.log('错误响应头:', err.response.headers);
          }
        }
        lastError = err.message;
        continue;
      }
    }
    
    if (response) {
      return response.data;
    }
    
    throw new Error(`所有API配置都请求失败，最后一个错误: ${lastError}`);
  } catch (error) {
    console.error('搜索城市失败:', error);
    if (error.response) {
      console.error('错误响应:', error.response.data);
      console.error('错误状态:', error.response.status);
    }
    throw error;
  }
};

export const getCurrentWeather = async (locationId) => {
  try {
    if (DEBUG_MODE) console.log(`获取实时天气, locationId: ${locationId}`);
    
    const headers = getAuthHeaders();
    
    if (DEBUG_MODE) console.log('请求头:', headers);
    
    const apiConfigs = [
      {
        url: '/qweather/v7/weather/now',
        description: '通过Vite代理访问和风天气API',
      },
      {
        url: `${QWEATHER_API_HOST}/v7/weather/now`,
        description: '直接访问和风天气API（备用）',
      },
    ];
    
    let response = null;
    let lastError = null;
    
    for (const config of apiConfigs) {
      if (DEBUG_MODE) console.log(`尝试: ${config.description}, URL: ${config.url}`);
      
      try {
        response = await apiClient.get(config.url, {
          params: {
            location: locationId,
          },
          headers: headers,
        });
        
        if (DEBUG_MODE) console.log('响应状态:', response.status);
        if (DEBUG_MODE) console.log('响应数据:', response.data);
        
        if (response.data && response.data.code === '200') {
          if (DEBUG_MODE) console.log(`成功: ${config.description}`);
          return response.data;
        } else if (response.data && response.data.code) {
          lastError = `API返回错误码: ${response.data.code}`;
          if (DEBUG_MODE) console.log(`API返回错误码: ${response.data.code}`);
        }
      } catch (err) {
        if (DEBUG_MODE) {
          console.log(`请求失败: ${config.description}`, err.message);
          if (err.response) {
            console.log('错误响应状态:', err.response.status);
            console.log('错误响应数据:', err.response.data);
          }
        }
        lastError = err.message;
        continue;
      }
    }
    
    if (response) {
      return response.data;
    }
    
    throw new Error(`获取实时天气失败，最后一个错误: ${lastError}`);
  } catch (error) {
    console.error('获取实时天气失败:', error);
    if (error.response) {
      console.error('错误响应:', error.response.data);
      console.error('错误状态:', error.response.status);
    }
    throw error;
  }
};

export const get7DayForecast = async (locationId) => {
  try {
    if (DEBUG_MODE) console.log(`获取天气预报, locationId: ${locationId}`);
    
    const headers = getAuthHeaders();
    
    const forecastTypes = [
      { days: '7d', path: '/v7/weather/7d' },
      { days: '3d', path: '/v7/weather/3d' },
    ];
    
    let response = null;
    let lastError = null;
    
    for (const type of forecastTypes) {
      const apiConfigs = [
        {
          url: `/qweather${type.path}`,
          description: `通过Vite代理访问${type.days}预报`,
        },
        {
          url: `${QWEATHER_API_HOST}${type.path}`,
          description: `直接访问${type.days}预报（备用）`,
        },
      ];
      
      for (const config of apiConfigs) {
        if (DEBUG_MODE) console.log(`尝试: ${config.description}, URL: ${config.url}`);
        
        try {
          response = await apiClient.get(config.url, {
            params: {
              location: locationId,
            },
            headers: headers,
          });
          
          if (DEBUG_MODE) console.log(`${type.days}预报响应:`, response.data);
          
          if (response.data && response.data.code === '200') {
            if (DEBUG_MODE) console.log(`成功: ${config.description}`);
            return response.data;
          }
        } catch (err) {
          if (DEBUG_MODE) console.log(`${type.days}预报请求失败:`, err.message);
          lastError = err.message;
          continue;
        }
      }
    }
    
    if (response) {
      return response.data;
    }
    
    throw new Error(`获取天气预报失败，最后一个错误: ${lastError}`);
  } catch (error) {
    console.error('获取天气预报失败:', error);
    if (error.response) {
      console.error('错误响应:', error.response.data);
      console.error('错误状态:', error.response.status);
    }
    throw error;
  }
};

export const getAirQuality = async (locationId) => {
  try {
    if (DEBUG_MODE) console.log(`获取空气质量, locationId: ${locationId}`);
    
    const headers = getAuthHeaders();
    
    const apiConfigs = [
      {
        url: '/qweather/v7/air/now',
        description: '通过Vite代理访问空气质量API',
      },
      {
        url: `${QWEATHER_API_HOST}/v7/air/now`,
        description: '直接访问空气质量API（备用）',
      },
    ];
    
    let response = null;
    let lastError = null;
    
    for (const config of apiConfigs) {
      if (DEBUG_MODE) console.log(`尝试: ${config.description}, URL: ${config.url}`);
      
      try {
        response = await apiClient.get(config.url, {
          params: {
            location: locationId,
          },
          headers: headers,
        });
        
        if (DEBUG_MODE) console.log('空气质量响应:', response.data);
        
        if (response.data && response.data.code === '200') {
          if (DEBUG_MODE) console.log(`成功: ${config.description}`);
          return response.data;
        } else if (response.data && response.data.code) {
          lastError = `API返回错误码: ${response.data.code}`;
          if (DEBUG_MODE) console.log(`API返回错误码: ${response.data.code}`);
        }
      } catch (err) {
        if (DEBUG_MODE) {
          console.log('空气质量请求失败:', err.message);
          if (err.response) {
            console.log('错误响应状态:', err.response.status);
            console.log('错误响应数据:', err.response.data);
          }
        }
        lastError = err.message;
        continue;
      }
    }
    
    if (response) {
      return response.data;
    }
    
    throw new Error(`获取空气质量失败，最后一个错误: ${lastError}`);
  } catch (error) {
    console.error('获取空气质量失败:', error);
    throw error;
  }
};

export const getAllWeatherData = async (locationId) => {
  try {
    if (DEBUG_MODE) console.log(`开始获取所有天气数据, locationId: ${locationId}`);
    
    const [currentWeather, forecast, airQuality] = await Promise.all([
      getCurrentWeather(locationId),
      get7DayForecast(locationId),
      getAirQuality(locationId),
    ]);
    
    if (DEBUG_MODE) console.log('所有天气数据获取成功');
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

export { AUTH_MODE };
