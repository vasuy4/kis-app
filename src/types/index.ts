// Типы недвижимости
export type PropertyType = 'apartment' | 'house' | 'land';

// Типы событий
export type EventType = 'meeting' | 'showing' | 'call';

// Клиент
export interface Client {
  id: string;
  lastName?: string;
  firstName?: string;
  middleName?: string;
  phone?: string;
  email?: string;
  createdAt: string;
  updatedAt: string;
}

// Риэлтор
export interface Realtor {
  id: string;
  lastName: string;
  firstName: string;
  middleName: string;
  commissionShare?: number; // 0-100, по умолчанию 45
  createdAt: string;
  updatedAt: string;
}

// Адрес
export interface Address {
  city?: string;
  street?: string;
  houseNumber?: string;
  apartmentNumber?: string;
}

// Координаты
export interface Coordinates {
  latitude?: number; // -90 до +90
  longitude?: number; // -180 до +180
}

// Базовый объект недвижимости
export interface PropertyBase {
  id: string;
  type: PropertyType;
  address: Address;
  coordinates: Coordinates;
  createdAt: string;
  updatedAt: string;
}

// Квартира
export interface ApartmentProperty extends PropertyBase {
  type: 'apartment';
  floor?: number;
  rooms?: number;
  area?: number;
}

// Дом
export interface HouseProperty extends PropertyBase {
  type: 'house';
  floors?: number;
  rooms?: number;
  area?: number;
}

// Земельный участок
export interface LandProperty extends PropertyBase {
  type: 'land';
  area?: number;
}

export type Property = ApartmentProperty | HouseProperty | LandProperty;

// Предложение (продажа)
export interface Offer {
  id: string;
  clientId: string;
  realtorId: string;
  propertyId: string;
  price: number;
  status: 'active' | 'in_deal';
  createdAt: string;
  updatedAt: string;
}

// Диапазон значений
export interface Range {
  min?: number;
  max?: number;
}

// Базовая потребность
export interface DemandBase {
  id: string;
  clientId: string;
  realtorId: string;
  propertyType: PropertyType;
  address: Address;
  priceRange: Range;
  status: 'active' | 'satisfied';
  createdAt: string;
  updatedAt: string;
}

// Потребность в квартире
export interface ApartmentDemand extends DemandBase {
  propertyType: 'apartment';
  areaRange?: Range;
  roomsRange?: Range;
  floorRange?: Range;
}

// Потребность в доме
export interface HouseDemand extends DemandBase {
  propertyType: 'house';
  areaRange?: Range;
  roomsRange?: Range;
  floorsRange?: Range;
}

// Потребность в земле
export interface LandDemand extends DemandBase {
  propertyType: 'land';
  areaRange?: Range;
}

export type Demand = ApartmentDemand | HouseDemand | LandDemand;

// Сделка
export interface Deal {
  id: string;
  demandId: string;
  offerId: string;
  createdAt: string;
  updatedAt: string;
}

// Событие
export interface Event {
  id: string;
  dateTime: string;
  duration?: number; // в минутах
  type: EventType;
  comment?: string;
  createdAt: string;
  updatedAt: string;
}

// Расчет комиссий
export interface CommissionCalculation {
  sellerServiceCost: number;
  buyerServiceCost: number;
  sellerRealtorCommission: number;
  buyerRealtorCommission: number;
  companyIncome: number;
}

// Полигон для поиска
export interface Polygon {
  points: Coordinates[];
}

// Формы создания/редактирования
export type ClientFormData = Omit<Client, 'id' | 'createdAt' | 'updatedAt'>;
export type RealtorFormData = Omit<Realtor, 'id' | 'createdAt' | 'updatedAt'>;
export type OfferFormData = Omit<Offer, 'id' | 'createdAt' | 'updatedAt' | 'status'>;
export type DealFormData = Omit<Deal, 'id' | 'createdAt' | 'updatedAt'>;
export type EventFormData = Omit<Event, 'id' | 'createdAt' | 'updatedAt'>;

// PropertyFormData - union тип для всех типов недвижимости
export type PropertyFormData =
  | Omit<ApartmentProperty, 'id' | 'createdAt' | 'updatedAt'>
  | Omit<HouseProperty, 'id' | 'createdAt' | 'updatedAt'>
  | Omit<LandProperty, 'id' | 'createdAt' | 'updatedAt'>;

// DemandFormData - union тип для всех типов потребностей
export type DemandFormData =
  | Omit<ApartmentDemand, 'id' | 'createdAt' | 'updatedAt' | 'status'>
  | Omit<HouseDemand, 'id' | 'createdAt' | 'updatedAt' | 'status'>
  | Omit<LandDemand, 'id' | 'createdAt' | 'updatedAt' | 'status'>;
