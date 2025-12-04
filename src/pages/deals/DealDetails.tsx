import React, { useMemo } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { ArrowLeft, Calculator, User, Users, Building2, Handshake } from 'lucide-react';
import { useStore } from '../../store';
import { PageWrapper } from '../../components/layout';
import { Button, Card, CardHeader, Badge } from '../../components/ui';
import {
  getShortAddress,
  getFullName,
  formatPrice,
  getPropertyTypeLabel,
  formatDate,
  calculateCommissions,
} from '../../utils';

export const DealDetails: React.FC = () => {
  const navigate = useNavigate();
  const { id } = useParams();
  const {
    getDeal,
    getOffer,
    getDemand,
    getClient,
    getRealtor,
    getProperty,
  } = useStore();

  const deal = id ? getDeal(id) : undefined;

  if (!deal) {
    return (
      <PageWrapper title="Сделка не найдена">
        <div className="text-center py-12">
          <p className="text-gray-500 mb-4">Сделка с таким ID не найдена</p>
          <Button onClick={() => navigate('/deals')}>
            Вернуться к списку
          </Button>
        </div>
      </PageWrapper>
    );
  }

  const offer = getOffer(deal.offerId);
  const demand = getDemand(deal.demandId);
  const property = offer ? getProperty(offer.propertyId) : undefined;
  const sellerClient = offer ? getClient(offer.clientId) : undefined;
  const buyerClient = demand ? getClient(demand.clientId) : undefined;
  const sellerRealtor = offer ? getRealtor(offer.realtorId) : undefined;
  const buyerRealtor = demand ? getRealtor(demand.realtorId) : undefined;

  const commissions = useMemo(() => {
    if (!offer || !demand || !property || !sellerRealtor || !buyerRealtor) return null;
    return calculateCommissions(offer, demand, property, sellerRealtor, buyerRealtor);
  }, [offer, demand, property, sellerRealtor, buyerRealtor]);

  return (
    <PageWrapper
      title="Детали сделки"
      subtitle={`Создана: ${formatDate(deal.createdAt)}`}
    >
      <Button
        variant="ghost"
        className="mb-4"
        onClick={() => navigate('/deals')}
      >
        <ArrowLeft className="w-4 h-4 mr-2" />
        К списку сделок
      </Button>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Основная информация */}
        <div className="lg:col-span-2 space-y-6">
          {/* Объект */}
          <Card>
            <CardHeader
              title="Объект сделки"
              action={
                <div className="flex items-center gap-2">
                  <Building2 className="w-5 h-5 text-gray-400" />
                  {property && (
                    <Badge variant="info">{getPropertyTypeLabel(property.type)}</Badge>
                  )}
                </div>
              }
            />

            {property ? (
              <div className="space-y-4">
                <div>
                  <p className="text-sm text-gray-500">Адрес</p>
                  <p className="text-lg font-semibold">{getShortAddress(property.address)}</p>
                </div>

                <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                  {'area' in property && property.area && (
                    <div className="p-3 bg-gray-50 rounded-lg">
                      <p className="text-xs text-gray-500">Площадь</p>
                      <p className="font-medium">{property.area} м²</p>
                    </div>
                  )}
                  {'rooms' in property && property.rooms && (
                    <div className="p-3 bg-gray-50 rounded-lg">
                      <p className="text-xs text-gray-500">Комнаты</p>
                      <p className="font-medium">{property.rooms}</p>
                    </div>
                  )}
                  {property.type === 'apartment' && 'floor' in property && property.floor && (
                    <div className="p-3 bg-gray-50 rounded-lg">
                      <p className="text-xs text-gray-500">Этаж</p>
                      <p className="font-medium">{property.floor}</p>
                    </div>
                  )}
                  {property.type === 'house' && 'floors' in property && property.floors && (
                    <div className="p-3 bg-gray-50 rounded-lg">
                      <p className="text-xs text-gray-500">Этажность</p>
                      <p className="font-medium">{property.floors}</p>
                    </div>
                  )}
                </div>

                <Button
                  size="sm"
                  variant="ghost"
                  onClick={() => navigate(`/properties/${property.id}`)}
                >
                  Подробнее об объекте
                </Button>
              </div>
            ) : (
              <p className="text-gray-500">Информация об объекте недоступна</p>
            )}
          </Card>

          {/* Участники */}
          <Card>
            <CardHeader
              title="Участники сделки"
              action={<Users className="w-5 h-5 text-gray-400" />}
            />

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {/* Продавец */}
              <div className="p-4 border border-orange-200 bg-orange-50 rounded-lg">
                <div className="flex items-center gap-2 mb-3">
                  <div className="p-1.5 bg-orange-100 rounded">
                    <User className="w-4 h-4 text-orange-600" />
                  </div>
                  <span className="font-medium text-orange-800">Продавец</span>
                </div>

                <div className="space-y-2">
                  <div>
                    <p className="text-xs text-gray-500">Клиент</p>
                    {sellerClient ? (
                      <button
                        onClick={() => navigate(`/clients/${sellerClient.id}`)}
                        className="text-blue-600 hover:underline font-medium"
                      >
                        {getFullName(sellerClient.lastName, sellerClient.firstName, sellerClient.middleName)}
                      </button>
                    ) : (
                      <span className="text-gray-400">-</span>
                    )}
                  </div>

                  <div>
                    <p className="text-xs text-gray-500">Риэлтор</p>
                    {sellerRealtor ? (
                      <button
                        onClick={() => navigate(`/realtors/${sellerRealtor.id}`)}
                        className="text-blue-600 hover:underline font-medium"
                      >
                        {getFullName(sellerRealtor.lastName, sellerRealtor.firstName, sellerRealtor.middleName)}
                      </button>
                    ) : (
                      <span className="text-gray-400">-</span>
                    )}
                    {sellerRealtor && (
                      <p className="text-xs text-gray-500">
                        Доля: {sellerRealtor.commissionShare ?? 45}%
                      </p>
                    )}
                  </div>
                </div>
              </div>

              {/* Покупатель */}
              <div className="p-4 border border-green-200 bg-green-50 rounded-lg">
                <div className="flex items-center gap-2 mb-3">
                  <div className="p-1.5 bg-green-100 rounded">
                    <User className="w-4 h-4 text-green-600" />
                  </div>
                  <span className="font-medium text-green-800">Покупатель</span>
                </div>

                <div className="space-y-2">
                  <div>
                    <p className="text-xs text-gray-500">Клиент</p>
                    {buyerClient ? (
                      <button
                        onClick={() => navigate(`/clients/${buyerClient.id}`)}
                        className="text-blue-600 hover:underline font-medium"
                      >
                        {getFullName(buyerClient.lastName, buyerClient.firstName, buyerClient.middleName)}
                      </button>
                    ) : (
                      <span className="text-gray-400">-</span>
                    )}
                  </div>

                  <div>
                    <p className="text-xs text-gray-500">Риэлтор</p>
                    {buyerRealtor ? (
                      <button
                        onClick={() => navigate(`/realtors/${buyerRealtor.id}`)}
                        className="text-blue-600 hover:underline font-medium"
                      >
                        {getFullName(buyerRealtor.lastName, buyerRealtor.firstName, buyerRealtor.middleName)}
                      </button>
                    ) : (
                      <span className="text-gray-400">-</span>
                    )}
                    {buyerRealtor && (
                      <p className="text-xs text-gray-500">
                        Доля: {buyerRealtor.commissionShare ?? 45}%
                      </p>
                    )}
                  </div>
                </div>
              </div>
            </div>
          </Card>
        </div>

        {/* Финансовый расчет */}
        <div className="lg:col-span-1">
          <Card className="sticky top-6">
            <CardHeader
              title="Финансовый расчет"
              action={<Calculator className="w-5 h-5 text-gray-400" />}
            />

            {offer && commissions ? (
              <div className="space-y-4">
                {/* Сумма сделки */}
                <div className="p-4 bg-gradient-to-r from-blue-500 to-blue-600 rounded-lg text-white">
                  <p className="text-sm opacity-80">Сумма сделки</p>
                  <p className="text-2xl font-bold">{formatPrice(offer.price)}</p>
                </div>

                <hr className="border-gray-200" />

                {/* Комиссия с продавца */}
                <div className="space-y-2">
                  <div className="flex justify-between items-center">
                    <span className="text-sm text-gray-500">Комиссия с продавца</span>
                    <span className="font-medium">{formatPrice(commissions.sellerServiceCost)}</span>
                  </div>
                  <div className="flex justify-between items-center text-sm">
                    <span className="text-gray-400 pl-4">Риэлтору продавца</span>
                    <span className="text-green-600">{formatPrice(commissions.sellerRealtorCommission)}</span>
                  </div>
                </div>

                {/* Комиссия с покупателя */}
                <div className="space-y-2">
                  <div className="flex justify-between items-center">
                    <span className="text-sm text-gray-500">Комиссия с покупателя</span>
                    <span className="font-medium">{formatPrice(commissions.buyerServiceCost)}</span>
                  </div>
                  <div className="flex justify-between items-center text-sm">
                    <span className="text-gray-400 pl-4">Риэлтору покупателя</span>
                    <span className="text-green-600">{formatPrice(commissions.buyerRealtorCommission)}</span>
                  </div>
                </div>

                <hr className="border-gray-200" />

                {/* Общие комиссии */}
                <div className="flex justify-between items-center">
                  <span className="text-sm font-medium">Всего комиссий</span>
                  <span className="font-bold">
                    {formatPrice(commissions.sellerServiceCost + commissions.buyerServiceCost)}
                  </span>
                </div>

                {/* Доход компании */}
                <div className="p-4 bg-blue-50 rounded-lg">
                  <p className="text-sm text-blue-600">Доход компании</p>
                  <p className="text-2xl font-bold text-blue-700">
                    {formatPrice(commissions.companyIncome)}
                  </p>
                </div>
              </div>
            ) : (
              <p className="text-gray-500">Расчет недоступен</p>
            )}
          </Card>
        </div>
      </div>
    </PageWrapper>
  );
};
