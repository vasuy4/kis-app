import React, { useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Users,
  UserCheck,
  Building2,
  Tag,
  ShoppingCart,
  Handshake,
  TrendingUp,
  Calendar,
  ArrowRight,
} from 'lucide-react';
import { useStore } from '../../store';
import { PageWrapper } from '../../components/layout';
import { Card, CardHeader, StatCard, Badge, Button } from '../../components/ui';
import {
  getFullName,
  getShortAddress,
  formatPrice,
  getPropertyTypeLabel,
  formatDate,
  calculateCommissions,
} from '../../utils';

export const Dashboard: React.FC = () => {
  const navigate = useNavigate();
  const {
    clients,
    realtors,
    properties,
    offers,
    demands,
    deals,
    events,
    getOffer,
    getDemand,
    getClient,
    getRealtor,
    getProperty,
  } = useStore();

  // Статистика
  const stats = useMemo(() => {
    const activeOffers = offers.filter((o) => o.status === 'active').length;
    const activeDemands = demands.filter((d) => d.status === 'active').length;

    // Общий доход компании
    let totalCompanyIncome = 0;
    deals.forEach((deal) => {
      const offer = getOffer(deal.offerId);
      const demand = getDemand(deal.demandId);
      if (!offer || !demand) return;

      const property = getProperty(offer.propertyId);
      const sellerRealtor = getRealtor(offer.realtorId);
      const buyerRealtor = getRealtor(demand.realtorId);

      if (!property || !sellerRealtor || !buyerRealtor) return;

      const commissions = calculateCommissions(offer, demand, property, sellerRealtor, buyerRealtor);
      totalCompanyIncome += commissions.companyIncome;
    });

    return {
      clients: clients.length,
      realtors: realtors.length,
      properties: properties.length,
      activeOffers,
      activeDemands,
      deals: deals.length,
      totalCompanyIncome,
    };
  }, [clients, realtors, properties, offers, demands, deals, getOffer, getDemand, getProperty, getRealtor]);

  // Последние сделки
  const recentDeals = useMemo(() => {
    return [...deals]
      .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
      .slice(0, 5);
  }, [deals]);

  // События на сегодня
  const todayEvents = useMemo(() => {
    const today = new Date().toDateString();
    return events
      .filter((e) => new Date(e.dateTime).toDateString() === today)
      .sort((a, b) => new Date(a.dateTime).getTime() - new Date(b.dateTime).getTime())
      .slice(0, 5);
  }, [events]);

  // Активные предложения
  const recentOffers = useMemo(() => {
    return [...offers]
      .filter((o) => o.status === 'active')
      .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
      .slice(0, 5);
  }, [offers]);

  return (
    <PageWrapper
      title="Главная"
      subtitle="Обзор системы CRM для агентства недвижимости"
    >
      {/* Статистика */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
        <StatCard
          title="Клиенты"
          value={stats.clients}
          icon={<Users className="w-6 h-6" />}
          color="blue"
        />
        <StatCard
          title="Риэлторы"
          value={stats.realtors}
          icon={<UserCheck className="w-6 h-6" />}
          color="purple"
        />
        <StatCard
          title="Объекты"
          value={stats.properties}
          icon={<Building2 className="w-6 h-6" />}
          color="green"
        />
        <StatCard
          title="Сделки"
          value={stats.deals}
          icon={<Handshake className="w-6 h-6" />}
          color="orange"
        />
      </div>

      {/* Вторая строка статистики */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
        <Card className="bg-gradient-to-r from-blue-500 to-blue-600 text-white">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-blue-100 text-sm">Активных предложений</p>
              <p className="text-3xl font-bold mt-1">{stats.activeOffers}</p>
            </div>
            <Tag className="w-10 h-10 text-blue-200" />
          </div>
        </Card>

        <Card className="bg-gradient-to-r from-green-500 to-green-600 text-white">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-green-100 text-sm">Активных потребностей</p>
              <p className="text-3xl font-bold mt-1">{stats.activeDemands}</p>
            </div>
            <ShoppingCart className="w-10 h-10 text-green-200" />
          </div>
        </Card>

        <Card className="bg-gradient-to-r from-purple-500 to-purple-600 text-white">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-purple-100 text-sm">Доход компании</p>
              <p className="text-2xl font-bold mt-1">{formatPrice(stats.totalCompanyIncome)}</p>
            </div>
            <TrendingUp className="w-10 h-10 text-purple-200" />
          </div>
        </Card>
      </div>

      {/* Основной контент */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Последние сделки */}
        <div className="lg:col-span-2">
          <Card>
            <CardHeader
              title="Последние сделки"
              subtitle={`Всего: ${deals.length}`}
              action={
                <Button size="sm" variant="ghost" onClick={() => navigate('/deals')}>
                  Все сделки
                  <ArrowRight className="w-4 h-4 ml-1" />
                </Button>
              }
            />

            {recentDeals.length > 0 ? (
              <div className="space-y-3">
                {recentDeals.map((deal) => {
                  const offer = getOffer(deal.offerId);
                  const property = offer ? getProperty(offer.propertyId) : undefined;
                  const buyerDemand = getDemand(deal.demandId);
                  const buyer = buyerDemand ? getClient(buyerDemand.clientId) : undefined;
                  const seller = offer ? getClient(offer.clientId) : undefined;

                  return (
                    <div
                      key={deal.id}
                      className="p-4 bg-gray-50 rounded-lg hover:bg-gray-100 cursor-pointer transition-colors"
                      onClick={() => navigate(`/deals/${deal.id}`)}
                    >
                      <div className="flex items-center justify-between">
                        <div>
                          <div className="flex items-center gap-2">
                            {property && (
                              <Badge variant="info" size="sm">
                                {getPropertyTypeLabel(property.type)}
                              </Badge>
                            )}
                            <span className="font-medium">
                              {property ? getShortAddress(property.address) : 'Объект'}
                            </span>
                          </div>
                          <p className="text-sm text-gray-500 mt-1">
                            {seller
                              ? getFullName(seller.lastName, seller.firstName, seller.middleName)
                              : '?'}{' '}
                            →{' '}
                            {buyer
                              ? getFullName(buyer.lastName, buyer.firstName, buyer.middleName)
                              : '?'}
                          </p>
                        </div>
                        <div className="text-right">
                          <p className="font-medium text-green-600">
                            {offer ? formatPrice(offer.price) : '-'}
                          </p>
                          <p className="text-xs text-gray-400">{formatDate(deal.createdAt)}</p>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            ) : (
              <div className="text-center py-8 text-gray-500">
                <Handshake className="w-12 h-12 mx-auto mb-3 text-gray-300" />
                <p>Сделок пока нет</p>
                <Button size="sm" variant="ghost" className="mt-2" onClick={() => navigate('/deals/new')}>
                  Создать первую сделку
                </Button>
              </div>
            )}
          </Card>
        </div>

        {/* Правая колонка */}
        <div className="space-y-6">
          {/* События на сегодня */}
          <Card>
            <CardHeader
              title="События сегодня"
              subtitle={`${todayEvents.length} событий`}
              action={
                <Button size="sm" variant="ghost" onClick={() => navigate('/events')}>
                  <Calendar className="w-4 h-4" />
                </Button>
              }
            />

            {todayEvents.length > 0 ? (
              <div className="space-y-2">
                {todayEvents.map((event) => (
                  <div
                    key={event.id}
                    className="flex items-center gap-3 p-2 rounded-lg hover:bg-gray-50"
                  >
                    <div className="text-sm text-gray-500">
                      {new Date(event.dateTime).toLocaleTimeString('ru-RU', {
                        hour: '2-digit',
                        minute: '2-digit',
                      })}
                    </div>
                    <div className="flex-1">
                      <Badge
                        variant={
                          event.type === 'meeting'
                            ? 'info'
                            : event.type === 'showing'
                            ? 'success'
                            : 'warning'
                        }
                        size="sm"
                      >
                        {event.type === 'meeting'
                          ? 'Встреча'
                          : event.type === 'showing'
                          ? 'Показ'
                          : 'Звонок'}
                      </Badge>
                      {event.comment && (
                        <p className="text-xs text-gray-500 mt-1 truncate">{event.comment}</p>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-center py-4 text-gray-500 text-sm">Нет событий на сегодня</p>
            )}
          </Card>

          {/* Новые предложения */}
          <Card>
            <CardHeader
              title="Новые предложения"
              action={
                <Button size="sm" variant="ghost" onClick={() => navigate('/offers')}>
                  <ArrowRight className="w-4 h-4" />
                </Button>
              }
            />

            {recentOffers.length > 0 ? (
              <div className="space-y-2">
                {recentOffers.map((offer) => {
                  const property = getProperty(offer.propertyId);
                  return (
                    <div
                      key={offer.id}
                      className="p-3 rounded-lg hover:bg-gray-50 cursor-pointer transition-colors"
                      onClick={() => navigate(`/offers/${offer.id}`)}
                    >
                      <div className="flex items-center justify-between">
                        <div>
                          <p className="font-medium text-sm">
                            {property ? getShortAddress(property.address) : 'Объект'}
                          </p>
                          {property && (
                            <Badge variant="info" size="sm">
                              {getPropertyTypeLabel(property.type)}
                            </Badge>
                          )}
                        </div>
                        <span className="font-medium text-green-600 text-sm">
                          {formatPrice(offer.price)}
                        </span>
                      </div>
                    </div>
                  );
                })}
              </div>
            ) : (
              <p className="text-center py-4 text-gray-500 text-sm">Нет активных предложений</p>
            )}
          </Card>
        </div>
      </div>
    </PageWrapper>
  );
};
