import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import {
  Client,
  Realtor,
  Property,
  Offer,
  Demand,
  Deal,
  Event,
  ClientFormData,
  RealtorFormData,
  PropertyFormData,
  OfferFormData,
  DemandFormData,
  DealFormData,
  EventFormData,
} from '../types';
import { generateId, getCurrentDateTime, offerSatisfiesDemand } from '../utils';

interface AppState {
  // Данные
  clients: Client[];
  realtors: Realtor[];
  properties: Property[];
  offers: Offer[];
  demands: Demand[];
  deals: Deal[];
  events: Event[];

  // Клиенты
  addClient: (data: ClientFormData) => Client;
  updateClient: (id: string, data: Partial<ClientFormData>) => void;
  deleteClient: (id: string) => { success: boolean; error?: string };
  getClient: (id: string) => Client | undefined;

  // Риэлторы
  addRealtor: (data: RealtorFormData) => Realtor;
  updateRealtor: (id: string, data: Partial<RealtorFormData>) => void;
  deleteRealtor: (id: string) => { success: boolean; error?: string };
  getRealtor: (id: string) => Realtor | undefined;

  // Объекты недвижимости
  addProperty: (data: PropertyFormData) => Property;
  updateProperty: (id: string, data: Partial<PropertyFormData>) => void;
  deleteProperty: (id: string) => { success: boolean; error?: string };
  getProperty: (id: string) => Property | undefined;

  // Предложения
  addOffer: (data: OfferFormData) => Offer;
  updateOffer: (id: string, data: Partial<OfferFormData>) => void;
  deleteOffer: (id: string) => { success: boolean; error?: string };
  getOffer: (id: string) => Offer | undefined;
  getOffersByClient: (clientId: string) => Offer[];
  getOffersByRealtor: (realtorId: string) => Offer[];
  getOffersByProperty: (propertyId: string) => Offer[];

  // Потребности
  addDemand: (data: DemandFormData) => Demand;
  updateDemand: (id: string, data: Partial<DemandFormData>) => void;
  deleteDemand: (id: string) => { success: boolean; error?: string };
  getDemand: (id: string) => Demand | undefined;
  getDemandsByClient: (clientId: string) => Demand[];
  getDemandsByRealtor: (realtorId: string) => Demand[];

  // Сделки
  addDeal: (data: DealFormData) => Deal;
  deleteDeal: (id: string) => void;
  getDeal: (id: string) => Deal | undefined;

  // События
  addEvent: (data: EventFormData) => Event;
  updateEvent: (id: string, data: Partial<EventFormData>) => void;
  deleteEvent: (id: string) => void;
  getEvent: (id: string) => Event | undefined;
  getEventsByDate: (date: string) => Event[];

  // Подбор
  findMatchingOffers: (demandId: string) => Offer[];
  findMatchingDemands: (offerId: string) => Demand[];
}

export const useStore = create<AppState>()(
  persist(
    (set, get) => ({
      // Начальные данные
      clients: [],
      realtors: [],
      properties: [],
      offers: [],
      demands: [],
      deals: [],
      events: [],

      // Клиенты
      addClient: (data) => {
        const newClient: Client = {
          ...data,
          id: generateId(),
          createdAt: getCurrentDateTime(),
          updatedAt: getCurrentDateTime(),
        };
        set((state) => ({ clients: [...state.clients, newClient] }));
        return newClient;
      },

      updateClient: (id, data) => {
        set((state) => ({
          clients: state.clients.map((c) =>
            c.id === id ? { ...c, ...data, updatedAt: getCurrentDateTime() } : c
          ),
        }));
      },

      deleteClient: (id) => {
        const state = get();
        const hasOffers = state.offers.some((o) => o.clientId === id);
        const hasDemands = state.demands.some((d) => d.clientId === id);

        if (hasOffers || hasDemands) {
          return {
            success: false,
            error: 'Невозможно удалить клиента — есть связанные потребности или предложения',
          };
        }

        set((state) => ({
          clients: state.clients.filter((c) => c.id !== id),
        }));
        return { success: true };
      },

      getClient: (id) => get().clients.find((c) => c.id === id),

      // Риэлторы
      addRealtor: (data) => {
        const newRealtor: Realtor = {
          ...data,
          id: generateId(),
          createdAt: getCurrentDateTime(),
          updatedAt: getCurrentDateTime(),
        };
        set((state) => ({ realtors: [...state.realtors, newRealtor] }));
        return newRealtor;
      },

      updateRealtor: (id, data) => {
        set((state) => ({
          realtors: state.realtors.map((r) =>
            r.id === id ? { ...r, ...data, updatedAt: getCurrentDateTime() } : r
          ),
        }));
      },

      deleteRealtor: (id) => {
        const state = get();
        const hasOffers = state.offers.some((o) => o.realtorId === id);
        const hasDemands = state.demands.some((d) => d.realtorId === id);

        if (hasOffers || hasDemands) {
          return {
            success: false,
            error: 'Невозможно удалить риэлтора — есть связанные потребности или предложения',
          };
        }

        set((state) => ({
          realtors: state.realtors.filter((r) => r.id !== id),
        }));
        return { success: true };
      },

      getRealtor: (id) => get().realtors.find((r) => r.id === id),

      // Объекты недвижимости
      addProperty: (data) => {
        const newProperty = {
          ...data,
          id: generateId(),
          createdAt: getCurrentDateTime(),
          updatedAt: getCurrentDateTime(),
        } as Property;
        set((state) => ({ properties: [...state.properties, newProperty] }));
        return newProperty;
      },

      updateProperty: (id, data) => {
        set((state) => ({
          properties: state.properties.map((p) =>
            p.id === id ? { ...p, ...data, updatedAt: getCurrentDateTime() } as Property : p
          ),
        }));
      },

      deleteProperty: (id) => {
        const state = get();
        const hasOffers = state.offers.some((o) => o.propertyId === id);

        if (hasOffers) {
          return {
            success: false,
            error: 'Невозможно удалить объект — есть связанные предложения',
          };
        }

        set((state) => ({
          properties: state.properties.filter((p) => p.id !== id),
        }));
        return { success: true };
      },

      getProperty: (id) => get().properties.find((p) => p.id === id),

      // Предложения
      addOffer: (data) => {
        const newOffer: Offer = {
          ...data,
          id: generateId(),
          status: 'active',
          createdAt: getCurrentDateTime(),
          updatedAt: getCurrentDateTime(),
        };
        set((state) => ({ offers: [...state.offers, newOffer] }));
        return newOffer;
      },

      updateOffer: (id, data) => {
        set((state) => ({
          offers: state.offers.map((o) =>
            o.id === id ? { ...o, ...data, updatedAt: getCurrentDateTime() } : o
          ),
        }));
      },

      deleteOffer: (id) => {
        const state = get();
        const hasDeal = state.deals.some((d) => d.offerId === id);

        if (hasDeal) {
          return {
            success: false,
            error: 'Невозможно удалить предложение — оно участвует в сделке',
          };
        }

        set((state) => ({
          offers: state.offers.filter((o) => o.id !== id),
        }));
        return { success: true };
      },

      getOffer: (id) => get().offers.find((o) => o.id === id),
      getOffersByClient: (clientId) => get().offers.filter((o) => o.clientId === clientId),
      getOffersByRealtor: (realtorId) => get().offers.filter((o) => o.realtorId === realtorId),
      getOffersByProperty: (propertyId) => get().offers.filter((o) => o.propertyId === propertyId),

      // Потребности
      addDemand: (data) => {
        const newDemand = {
          ...data,
          id: generateId(),
          status: 'active',
          createdAt: getCurrentDateTime(),
          updatedAt: getCurrentDateTime(),
        } as Demand;
        set((state) => ({ demands: [...state.demands, newDemand] }));
        return newDemand;
      },

      updateDemand: (id, data) => {
        set((state) => ({
          demands: state.demands.map((d) =>
            d.id === id ? { ...d, ...data, updatedAt: getCurrentDateTime() } as Demand : d
          ),
        }));
      },

      deleteDemand: (id) => {
        const state = get();
        const hasDeal = state.deals.some((d) => d.demandId === id);

        if (hasDeal) {
          return {
            success: false,
            error: 'Невозможно удалить потребность — она участвует в сделке',
          };
        }

        set((state) => ({
          demands: state.demands.filter((d) => d.id !== id),
        }));
        return { success: true };
      },

      getDemand: (id) => get().demands.find((d) => d.id === id),
      getDemandsByClient: (clientId) => get().demands.filter((d) => d.clientId === clientId),
      getDemandsByRealtor: (realtorId) => get().demands.filter((d) => d.realtorId === realtorId),

      // Сделки
      addDeal: (data) => {
        const newDeal: Deal = {
          ...data,
          id: generateId(),
          createdAt: getCurrentDateTime(),
          updatedAt: getCurrentDateTime(),
        };

        set((state) => ({
          deals: [...state.deals, newDeal],
          offers: state.offers.map((o) =>
            o.id === data.offerId ? { ...o, status: 'in_deal' as const } : o
          ),
          demands: state.demands.map((d) =>
            d.id === data.demandId ? { ...d, status: 'satisfied' as const } : d
          ),
        }));

        return newDeal;
      },

      deleteDeal: (id) => {
        const deal = get().getDeal(id);
        if (!deal) return;

        set((state) => ({
          deals: state.deals.filter((d) => d.id !== id),
          offers: state.offers.map((o) =>
            o.id === deal.offerId ? { ...o, status: 'active' as const } : o
          ),
          demands: state.demands.map((d) =>
            d.id === deal.demandId ? { ...d, status: 'active' as const } : d
          ),
        }));
      },

      getDeal: (id) => get().deals.find((d) => d.id === id),

      // События
      addEvent: (data) => {
        const newEvent: Event = {
          ...data,
          id: generateId(),
          createdAt: getCurrentDateTime(),
          updatedAt: getCurrentDateTime(),
        };
        set((state) => ({ events: [...state.events, newEvent] }));
        return newEvent;
      },

      updateEvent: (id, data) => {
        set((state) => ({
          events: state.events.map((e) =>
            e.id === id ? { ...e, ...data, updatedAt: getCurrentDateTime() } : e
          ),
        }));
      },

      deleteEvent: (id) => {
        set((state) => ({
          events: state.events.filter((e) => e.id !== id),
        }));
      },

      getEvent: (id) => get().events.find((e) => e.id === id),

      getEventsByDate: (date) => {
        const targetDate = new Date(date).toDateString();
        return get().events.filter((e) => {
          const eventDate = new Date(e.dateTime).toDateString();
          return eventDate === targetDate;
        });
      },

      // Подбор
      findMatchingOffers: (demandId) => {
        const state = get();
        const demand = state.getDemand(demandId);
        if (!demand) return [];

        return state.offers
          .filter((offer) => offer.status === 'active')
          .filter((offer) => {
            const property = state.getProperty(offer.propertyId);
            if (!property) return false;
            return offerSatisfiesDemand(offer, demand, property);
          });
      },

      findMatchingDemands: (offerId) => {
        const state = get();
        const offer = state.getOffer(offerId);
        if (!offer) return [];

        const property = state.getProperty(offer.propertyId);
        if (!property) return [];

        return state.demands
          .filter((demand) => demand.status === 'active')
          .filter((demand) => offerSatisfiesDemand(offer, demand, property));
      },
    }),
    {
      name: 'kis-app-storage',
    }
  )
);
