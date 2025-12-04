import React from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { ArrowLeft, Edit2, Search, Handshake } from 'lucide-react';
import { useStore } from '../../store';
import { PageWrapper } from '../../components/layout';
import { Button, Card, CardHeader, Badge, Table } from '../../components/ui';
import { getShortAddress, getFullName, formatPrice, getPropertyTypeLabel, formatDate } from '../../utils';
import { Demand } from '../../types';

export const OfferDetails: React.FC = () => {
  const navigate = useNavigate();
  const { id } = useParams();
  const {
    getOffer,
    getClient,
    getRealtor,
    getProperty,
    findMatchingDemands,
  } = useStore();

  const offer = id ? getOffer(id) : undefined;

  if (!offer) {
    return (
      <PageWrapper title="Предложение не найдено">
        <div className="text-center py-12">
          <p className="text-gray-500 mb-4">Предложение с таким ID не найдено</p>
          <Button onClick={() => navigate('/offers')}>
            Вернуться к списку
          </Button>
        </div>
      </PageWrapper>
    );
  }

  const client = getClient(offer.clientId);
  const realtor = getRealtor(offer.realtorId);
  const property = getProperty(offer.propertyId);
  const matchingDemands = findMatchingDemands(offer.id);

  const demandColumns = [
    {
      key: 'client',
      title: 'Покупатель',
      render: (demand: Demand) => {
        const client = getClient(demand.clientId);
        return client
          ? getFullName(client.lastName, client.firstName, client.middleName)
          : '-';
      },
    },
    {
      key: 'realtor',
      title: 'Риэлтор',
      render: (demand: Demand) => {
        const realtor = getRealtor(demand.realtorId);
        return realtor
          ? getFullName(realtor.lastName, realtor.firstName, realtor.middleName)
          : '-';
      },
    },
    {
      key: 'budget',
      title: 'Бюджет',
      render: (demand: Demand) => {
        const { min, max } = demand.priceRange;
        if (min && max) return `${formatPrice(min)} - ${formatPrice(max)}`;
        if (min) return `от ${formatPrice(min)}`;
        if (max) return `до ${formatPrice(max)}`;
        return 'Не указан';
      },
    },
    {
      key: 'actions',
      title: '',
      render: (demand: Demand) => (
        <Button
          size="sm"
          variant="success"
          onClick={() => navigate(`/deals/new?offerId=${offer.id}&demandId=${demand.id}`)}
        >
          <Handshake className="w-4 h-4 mr-1" />
          Создать сделку
        </Button>
      ),
    },
  ];

  return (
    <PageWrapper
      title={property ? getShortAddress(property.address) : 'Предложение'}
      subtitle={`Создано: ${formatDate(offer.createdAt)}`}
    >
      <Button
        variant="ghost"
        className="mb-4"
        onClick={() => navigate('/offers')}
      >
        <ArrowLeft className="w-4 h-4 mr-2" />
        К списку предложений
      </Button>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Информация о предложении */}
        <div className="lg:col-span-1 space-y-6">
          <Card>
            <CardHeader
              title="Информация"
              action={
                <Button
                  size="sm"
                  variant="ghost"
                  onClick={() => navigate(`/offers/${offer.id}/edit`)}
                >
                  <Edit2 className="w-4 h-4" />
                </Button>
              }
            />

            <div className="space-y-4">
              <div>
                <p className="text-sm text-gray-500">Статус</p>
                <Badge
                  variant={offer.status === 'active' ? 'success' : 'warning'}
                  size="md"
                >
                  {offer.status === 'active' ? 'Активно' : 'В сделке'}
                </Badge>
              </div>

              <div>
                <p className="text-sm text-gray-500">Цена</p>
                <p className="text-2xl font-bold text-gray-900">{formatPrice(offer.price)}</p>
              </div>

              {property && (
                <div className="pt-4 border-t border-gray-200">
                  <p className="text-sm text-gray-500 mb-2">Объект</p>
                  <div className="p-3 bg-gray-50 rounded-lg">
                    <Badge variant="info" size="sm" className="mb-2">
                      {getPropertyTypeLabel(property.type)}
                    </Badge>
                    <p className="font-medium">{getShortAddress(property.address)}</p>
                    {'area' in property && property.area && (
                      <p className="text-sm text-gray-500 mt-1">{property.area} м²</p>
                    )}
                    <Button
                      size="sm"
                      variant="ghost"
                      className="mt-2"
                      onClick={() => navigate(`/properties/${property.id}`)}
                    >
                      Подробнее
                    </Button>
                  </div>
                </div>
              )}
            </div>
          </Card>

          <Card>
            <CardHeader title="Участники" />

            <div className="space-y-4">
              <div>
                <p className="text-sm text-gray-500 mb-1">Клиент-продавец</p>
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

        {/* Подходящие потребности */}
        <div className="lg:col-span-2">
          <Card>
            <CardHeader
              title="Подходящие потребности"
              subtitle={`Найдено: ${matchingDemands.length}`}
              action={
                <div className="flex items-center gap-2 text-sm text-gray-500">
                  <Search className="w-4 h-4" />
                  Автоматический подбор
                </div>
              }
            />

            {offer.status === 'in_deal' ? (
              <div className="py-8 text-center text-gray-500">
                Предложение уже участвует в сделке
              </div>
            ) : (
              <Table
                columns={demandColumns}
                data={matchingDemands}
                keyExtractor={(demand) => demand.id}
                onView={(demand) => navigate(`/demands/${demand.id}`)}
                emptyMessage="Подходящие потребности не найдены"
              />
            )}
          </Card>
        </div>
      </div>
    </PageWrapper>
  );
};
