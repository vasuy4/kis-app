import { v4 as uuidv4 } from 'uuid';
import {
  Client,
  Realtor,
  Property,
  Offer,
  Demand,
  Address,
  Coordinates,
  CommissionCalculation,
  PropertyType,
  Range,
  ApartmentProperty,
  HouseProperty,
  LandProperty,
  ApartmentDemand,
  HouseDemand,
} from '../types';

// Генерация уникального ID
export const generateId = (): string => uuidv4();

// Получение текущей даты в ISO формате
export const getCurrentDateTime = (): string => new Date().toISOString();

// Форматирование даты
export const formatDate = (dateStr: string): string => {
  const date = new Date(dateStr);
  return date.toLocaleDateString('ru-RU', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  });
};

export const formatDateTime = (dateStr: string): string => {
  const date = new Date(dateStr);
  return date.toLocaleString('ru-RU', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
};

// Форматирование цены
export const formatPrice = (price: number): string => {
  return new Intl.NumberFormat('ru-RU', {
    style: 'currency',
    currency: 'RUB',
    maximumFractionDigits: 0,
  }).format(price);
};

// Сборка ФИО
export const getFullName = (
  lastName?: string,
  firstName?: string,
  middleName?: string
): string => {
  return [lastName, firstName, middleName].filter(Boolean).join(' ') || 'Не указано';
};

// Сборка краткого адреса
export const getShortAddress = (address: Address): string => {
  const parts: string[] = [];
  if (address.city) parts.push(address.city);
  if (address.street) parts.push(`ул. ${address.street}`);
  if (address.houseNumber) parts.push(`д. ${address.houseNumber}`);
  if (address.apartmentNumber) parts.push(`кв. ${address.apartmentNumber}`);
  return parts.join(', ') || 'Адрес не указан';
};

// Расстояние Левенштейна
export const levenshteinDistance = (str1: string, str2: string): number => {
  const s1 = str1.toLowerCase();
  const s2 = str2.toLowerCase();

  const matrix: number[][] = [];

  for (let i = 0; i <= s1.length; i++) {
    matrix[i] = [i];
  }

  for (let j = 0; j <= s2.length; j++) {
    matrix[0][j] = j;
  }

  for (let i = 1; i <= s1.length; i++) {
    for (let j = 1; j <= s2.length; j++) {
      if (s1[i - 1] === s2[j - 1]) {
        matrix[i][j] = matrix[i - 1][j - 1];
      } else {
        matrix[i][j] = Math.min(
          matrix[i - 1][j - 1] + 1,
          matrix[i][j - 1] + 1,
          matrix[i - 1][j] + 1
        );
      }
    }
  }

  return matrix[s1.length][s2.length];
};

// Нечеткий поиск по ФИО (клиенты/риэлторы)
export const fuzzySearchByName = <T extends { lastName?: string; firstName?: string; middleName?: string }>(
  items: T[],
  searchQuery: string,
  maxDistance: number = 3
): T[] => {
  if (!searchQuery.trim()) return items;

  const query = searchQuery.toLowerCase().trim();

  return items.filter((item) => {
    const fullName = getFullName(item.lastName, item.firstName, item.middleName).toLowerCase();

    // Точное вхождение подстроки
    if (fullName.includes(query)) return true;

    // Проверка каждой части ФИО
    const nameParts = [item.lastName, item.firstName, item.middleName].filter(Boolean) as string[];

    for (const part of nameParts) {
      if (levenshteinDistance(part.toLowerCase(), query) <= maxDistance) {
        return true;
      }
    }

    // Проверка полного имени
    if (levenshteinDistance(fullName, query) <= maxDistance * 2) {
      return true;
    }

    return false;
  });
};

// Нечеткий поиск по адресу (объекты недвижимости)
export const fuzzySearchByAddress = (
  items: Property[],
  searchQuery: string
): Property[] => {
  if (!searchQuery.trim()) return items;

  const query = searchQuery.toLowerCase().trim();

  return items.filter((item) => {
    const address = item.address;

    // Точное вхождение в полный адрес
    const fullAddress = getShortAddress(address).toLowerCase();
    if (fullAddress.includes(query)) return true;

    // Нечеткий поиск по частям адреса
    if (address.city && levenshteinDistance(address.city.toLowerCase(), query) <= 3) return true;
    if (address.street && levenshteinDistance(address.street.toLowerCase(), query) <= 3) return true;
    if (address.houseNumber && levenshteinDistance(address.houseNumber.toLowerCase(), query) <= 1) return true;
    if (address.apartmentNumber && levenshteinDistance(address.apartmentNumber.toLowerCase(), query) <= 1) return true;

    return false;
  });
};

// Проверка точки внутри полигона (алгоритм ray casting)
export const isPointInPolygon = (point: Coordinates, polygon: Coordinates[]): boolean => {
  if (!point.latitude || !point.longitude || polygon.length < 3) return false;

  const x = point.longitude;
  const y = point.latitude;
  let inside = false;

  for (let i = 0, j = polygon.length - 1; i < polygon.length; j = i++) {
    const xi = polygon[i].longitude || 0;
    const yi = polygon[i].latitude || 0;
    const xj = polygon[j].longitude || 0;
    const yj = polygon[j].latitude || 0;

    const intersect = yi > y !== yj > y && x < ((xj - xi) * (y - yi)) / (yj - yi) + xi;
    if (intersect) inside = !inside;
  }

  return inside;
};

// Поиск объектов внутри полигона
export const searchPropertiesInPolygon = (
  properties: Property[],
  polygon: Coordinates[]
): Property[] => {
  return properties.filter((property) =>
    isPointInPolygon(property.coordinates, polygon)
  );
};

// Проверка соответствия значения диапазону
export const isInRange = (value: number | undefined, range: Range): boolean => {
  if (value === undefined) return true;
  if (range.min !== undefined && value < range.min) return false;
  if (range.max !== undefined && value > range.max) return false;
  return true;
};

// Проверка соответствия адреса требованиям потребности
export const addressMatches = (propertyAddress: Address, demandAddress: Address): boolean => {
  if (demandAddress.city && propertyAddress.city !== demandAddress.city) return false;
  if (demandAddress.street && propertyAddress.street !== demandAddress.street) return false;
  if (demandAddress.houseNumber && propertyAddress.houseNumber !== demandAddress.houseNumber) return false;
  if (demandAddress.apartmentNumber && propertyAddress.apartmentNumber !== demandAddress.apartmentNumber) return false;
  return true;
};

// Проверка удовлетворяет ли предложение потребность
export const offerSatisfiesDemand = (
  offer: Offer,
  demand: Demand,
  property: Property
): boolean => {
  // Тип объекта должен совпадать
  if (property.type !== demand.propertyType) return false;

  // Проверка адреса
  if (!addressMatches(property.address, demand.address)) return false;

  // Проверка цены
  if (!isInRange(offer.price, demand.priceRange)) return false;

  // Проверка дополнительных полей в зависимости от типа
  if (property.type === 'apartment' && demand.propertyType === 'apartment') {
    const prop = property as ApartmentProperty;
    const dem = demand as ApartmentDemand;

    if (dem.areaRange && !isInRange(prop.area, dem.areaRange)) return false;
    if (dem.roomsRange && !isInRange(prop.rooms, dem.roomsRange)) return false;
    if (dem.floorRange && !isInRange(prop.floor, dem.floorRange)) return false;
  } else if (property.type === 'house' && demand.propertyType === 'house') {
    const prop = property as HouseProperty;
    const dem = demand as HouseDemand;

    if (dem.areaRange && !isInRange(prop.area, dem.areaRange)) return false;
    if (dem.roomsRange && !isInRange(prop.rooms, dem.roomsRange)) return false;
    if (dem.floorsRange && !isInRange(prop.floors, dem.floorsRange)) return false;
  } else if (property.type === 'land' && demand.propertyType === 'land') {
    const prop = property as LandProperty;
    const dem = demand;

    if ('areaRange' in dem && dem.areaRange && !isInRange(prop.area, dem.areaRange)) return false;
  }

  return true;
};

// Получение типа недвижимости на русском
export const getPropertyTypeLabel = (type: PropertyType): string => {
  const labels: Record<PropertyType, string> = {
    apartment: 'Квартира',
    house: 'Дом',
    land: 'Земельный участок',
  };
  return labels[type];
};

// Расчет комиссий для сделки
export const calculateCommissions = (
  offer: Offer,
  demand: Demand,
  property: Property,
  sellerRealtor: Realtor,
  buyerRealtor: Realtor
): CommissionCalculation => {
  const price = offer.price;

  // Стоимость услуг для клиента-продавца
  let sellerServiceCost: number;
  switch (property.type) {
    case 'apartment':
      sellerServiceCost = 36000 + price * 0.01;
      break;
    case 'land':
      sellerServiceCost = 30000 + price * 0.02;
      break;
    case 'house':
      sellerServiceCost = 30000 + price * 0.01;
      break;
  }

  // Стоимость услуг для клиента-покупателя
  const buyerServiceCost = price * 0.03;

  // Доли риэлторов (по умолчанию 45%)
  const sellerRealtorShare = (sellerRealtor.commissionShare ?? 45) / 100;
  const buyerRealtorShare = (buyerRealtor.commissionShare ?? 45) / 100;

  // Отчисления риэлторам
  const sellerRealtorCommission = sellerServiceCost * sellerRealtorShare;
  const buyerRealtorCommission = buyerServiceCost * buyerRealtorShare;

  // Доход компании
  const companyIncome =
    (sellerServiceCost - sellerRealtorCommission) +
    (buyerServiceCost - buyerRealtorCommission);

  return {
    sellerServiceCost: Math.round(sellerServiceCost),
    buyerServiceCost: Math.round(buyerServiceCost),
    sellerRealtorCommission: Math.round(sellerRealtorCommission),
    buyerRealtorCommission: Math.round(buyerRealtorCommission),
    companyIncome: Math.round(companyIncome),
  };
};

// Валидация email
export const isValidEmail = (email: string): boolean => {
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return emailRegex.test(email);
};

// Валидация телефона (базовая)
export const isValidPhone = (phone: string): boolean => {
  const phoneRegex = /^[\d\s\+\-\(\)]{7,20}$/;
  return phoneRegex.test(phone);
};

// Валидация широты
export const isValidLatitude = (lat: number): boolean => {
  return lat >= -90 && lat <= 90;
};

// Валидация долготы
export const isValidLongitude = (lon: number): boolean => {
  return lon >= -180 && lon <= 180;
};

// Валидация диапазона (min <= max)
export const isValidRange = (range: Range): boolean => {
  if (range.min !== undefined && range.max !== undefined) {
    return range.min <= range.max;
  }
  return true;
};

// Валидация клиента
export const validateClient = (client: Partial<Client>): string[] => {
  const errors: string[] = [];

  // Хотя бы телефон или email должен быть заполнен
  if (!client.phone && !client.email) {
    errors.push('Необходимо указать телефон или email');
  }

  if (client.phone && !isValidPhone(client.phone)) {
    errors.push('Некорректный формат телефона');
  }

  if (client.email && !isValidEmail(client.email)) {
    errors.push('Некорректный формат email');
  }

  return errors;
};

// Валидация риэлтора
export const validateRealtor = (realtor: Partial<Realtor>): string[] => {
  const errors: string[] = [];

  if (!realtor.lastName?.trim()) {
    errors.push('Фамилия обязательна');
  }
  if (!realtor.firstName?.trim()) {
    errors.push('Имя обязательно');
  }
  if (!realtor.middleName?.trim()) {
    errors.push('Отчество обязательно');
  }

  if (realtor.commissionShare !== undefined) {
    if (realtor.commissionShare < 0 || realtor.commissionShare > 100) {
      errors.push('Доля от комиссии должна быть от 0 до 100');
    }
  }

  return errors;
};

// Валидация координат
export const validateCoordinates = (coordinates: Coordinates): string[] => {
  const errors: string[] = [];

  if (coordinates.latitude !== undefined && !isValidLatitude(coordinates.latitude)) {
    errors.push('Широта должна быть от -90 до +90');
  }

  if (coordinates.longitude !== undefined && !isValidLongitude(coordinates.longitude)) {
    errors.push('Долгота должна быть от -180 до +180');
  }

  return errors;
};
