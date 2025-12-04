import React from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { ArrowLeft, Edit2, Search, Handshake } from 'lucide-react';
import { useStore } from '../../store';
import { PageWrapper } from '../../components/layout';
import { Button, Card, CardHeader, Badge, Table } from '../../components/ui';
import { getShortAddress, getFullName, formatPrice, getPropertyTypeLabel, formatDate } from '../../utils';
import { Offer } from '../../types';

export const DemandDetails: React.FC = () => {
  const navigate = useNavigate();
  const { id } = useParams();
  const {
    getDemand,
    getClient,
    getRealtor,
    getProperty,
    findMatchingOffers,
  } = useStore();

  const demand = id ? getDemand(id) : undefined;

  if (!demand) {
    return (
      <PageWrapper title="Потребность не найдена">
        <div className="text-center py-12">
          <p className="text-gray-500 mb-4">Потребность с таким ID не найдена</p>
          <Button onClick={() => navigate('/demands')}>
            Вернуться к списку
          </Button>
        </div>
      </PageWrapper>
    );
  }

  const client = getClient(demand.clientId);
  const realtor = getRealtor(demand.realtorId);
  const matchingOffers = findMatchingOffers(demand.id);

  const offerColumns = [
    {
      key: 'property',
      title: 'Объект',
      render: (offer: Offer) => {
        const property = getProperty(offer.propertyId);
        return property ? getShortAddress(property.address) : '-';
      },
    },
    {
      key: 'client',
      title: 'Продавец',
      render: (offer: Offer) => {
        const client = getClient(offer.clientId);
        return client
          ? getFullName(client.lastName, client.firstName, client.middleName)
          : '-';
      },
    },
    {
      key: 'price',
      title: 'Цена',
      render: (offer: Offer) => formatPrice(offer.price),
    },
    {
      key: 'actions',
      title: '',
      render: (offer: Offer) => (
        <Button
          size="sm"
          variant="success"
          onClick={() => navigate(`/deals/new?demandId=${demand.id}&offerId=${offer.id}`)}
        >
          <Handshake className="w-4 h-4 mr-1" />
          Создать сделку
        </Button>
      ),
    },
  ];

  const formatRange = (min?: number, max?: number, suffix = ''): string => {
    if (min !== undefined && max !== undefined) {
      return `${min}${suffix} - ${max}${suffix}`;
    }
    if (min !== undefined) return `от ${min}${suffix}`;
    if (max !== undefined) return `до ${max}${suffix}`;
    return 'Любой';
  };

  return (
    <PageWrapper
      title={`Потребность: ${getPropertyTypeLabel(demand.propertyType)}`}
      subtitle={`Создана: ${formatDate(demand.createdAt)}`}
    >
      <Button
        variant="ghost"
        className="mb-4"
        onClick={() => navigate('/demands')}
      >
        <ArrowLeft className="w-4 h-4 mr-2" />
        К списку потребностей
      </Button>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Информация о потребности */}
        <div className="lg:col-span-1 space-y-6">
          <Card>
            <CardHeader
              title="Основные параметры"
              action={
                <Button
                  size="sm"
                  variant="ghost"
                  onClick={() => navigate(`/demands/${demand.id}/edit`)}
                >
                  <Edit2 className="w-4 h-4" />
                </Button>
              }
            />

            <div className="space-y-4">
              <div>
                <p className="text-sm text-gray-500">Статус</p>
                <Badge
                  variant={demand.status === 'active' ? 'success' : 'warning'}
                  size="md"
                >
                  {demand.status === 'active' ? 'Активна' : 'Удовлетворена'}
                </Badge>
              </div>

              <div>
                <p className="text-sm text-gray-500">Тип объекта</p>
                <Badge variant="info" size="md">
                  {getPropertyTypeLabel(demand.propertyType)}
                </Badge>
              </div>

              <div>
                <p className="text-sm text-gray-500">Желаемый адрес</p>
                <p className="font-medium">
                  {getShortAddress(demand.address) || 'Любой'}
                </p>
              </div>

              <div>
                <p className="text-sm text-gray-500">Бюджет</p>
                <p className="text-xl font-bold text-gray-900">
                  {formatRange(demand.priceRange.min, demand.priceRange.max, ' руб.')}
                </p>
              </div>
            </div>
          </Card>

          <Card>
            <CardHeader title="Требования" />

            <div className="space-y-3">
              {'areaRange' in demand && (
                <div className="flex items-center justify-between text-sm">
                  <span className="text-gray-500">Площадь</span>
                  <span className="font-medium">
                    {formatRange(demand.areaRange?.min, demand.areaRange?.max, ' м²')}
                  </span>
                </div>
              )}

              {'roomsRange' in demand && (
                <div className="flex items-center justify-between text-sm">
                  <span className="text-gray-500">Комнаты</span>
                  <span className="font-medium">
                    {formatRange(demand.roomsRange?.min, demand.roomsRange?.max)}
                  </span>
                </div>
              )}

              {demand.propertyType === 'apartment' && 'floorRange' in demand && (
                <div className="flex items-center justify-between text-sm">
                  <span className="text-gray-500">Этаж</span>
                  <span className="font-medium">
                    {formatRange(demand.floorRange?.min, demand.floorRange?.max)}
                  </span>
                </div>
              )}

              {demand.propertyType === 'house' && 'floorsRange' in demand && (
                <div className="flex items-center justify-between text-sm">
                  <span className="text-gray-500">Этажность</span>
                  <span className="font-medium">
                    {formatRange(demand.floorsRange?.min, demand.floorsRange?.max)}
                  </span>
                </div>
              )}
            </div>
          </Card>

          <Card>
            <CardHeader title="Участники" />

            <div className="space-y-4">
              <div>
                <p className="text-sm text-gray-500 mb-1">Клиент-покупатель</p>
                {client ? (
                  <button
                    onClick={() => navigate(`/clients/${client.id}`)}
                    className="text-blue-600 hover:underline font-medium"
                  >
                    {getFullName(client.lastName, client.firstName, client.middleName)}
                  </button>
                ) : (
                  <span className="text-gray-400">-</span>
                )}
              </div>

              <div>
                <p className="text-sm text-gray-500 mb-1">Риэлтор</p>
                {realtor ? (
                  <button
                    onClick={() => navigate(`/realtors/${realtor.id}`)}
                    className="text-blue-600 hover:underline font-medium"
                  >
                    {getFullName(realtor.lastName, realtor.firstName, realtor.middleName)}
                  </button>
                ) : (
                  <span className="text-gray-400">-</span>
                )}
              </div>
            </div>
          </Card>
        </div>

        {/* Подходящие предложения */}
        <div className="lg:col-span-2">
          <Card>
            <CardHeader
              title="Подходящие предложения"
              subtitle={`Найдено: ${matchingOffers.length}`}
              action={
                <div className="flex items-center gap-2 text-sm text-gray-500">
                  <Search className="w-4 h-4" />
                  Автоматический подбор
                </div>
              }
            />

            {demand.status === 'satisfied' ? (
              <div className="py-8 text-center text-gray-500">
                Потребность уже удовлетворена сделкой
              </div>
            ) : (
              <Table
                columns={offerColumns}
                data={matchingOffers}
                keyExtractor={(offer) => offer.id}
                onView={(offer) => navigate(`/offers/${offer.id}`)}
                emptyMessage="Подходящие предложения не найдены"
              />
            )}
          </Card>
        </div>
      </div>
    </PageWrapper>
  );
};
