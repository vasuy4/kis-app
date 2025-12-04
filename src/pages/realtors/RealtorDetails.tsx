import React from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { ArrowLeft, Edit2, Percent, Tag, ShoppingCart } from 'lucide-react';
import { useStore } from '../../store';
import { PageWrapper } from '../../components/layout';
import { Button, Card, CardHeader, Badge, Table } from '../../components/ui';
import { getFullName, getShortAddress, formatPrice, getPropertyTypeLabel, formatDate } from '../../utils';
import { Offer, Demand } from '../../types';

export const RealtorDetails: React.FC = () => {
  const navigate = useNavigate();
  const { id } = useParams();
  const { getRealtor, getOffersByRealtor, getDemandsByRealtor, getProperty, getClient } = useStore();

  const realtor = id ? getRealtor(id) : undefined;

  if (!realtor) {
    return (
      <PageWrapper title="Риэлтор не найден">
        <div className="text-center py-12">
          <p className="text-gray-500 mb-4">Риэлтор с таким ID не найден</p>
          <Button onClick={() => navigate('/realtors')}>
            Вернуться к списку
          </Button>
        </div>
      </PageWrapper>
    );
  }

  const offers = getOffersByRealtor(realtor.id);
  const demands = getDemandsByRealtor(realtor.id);

  const offerColumns = [
    {
      key: 'client',
      title: 'Клиент',
      render: (offer: Offer) => {
        const client = getClient(offer.clientId);
        return client ? getFullName(client.lastName, client.firstName, client.middleName) : '-';
      },
    },
    {
      key: 'property',
      title: 'Объект',
      render: (offer: Offer) => {
        const property = getProperty(offer.propertyId);
        return property ? getShortAddress(property.address) : '-';
      },
    },
    {
      key: 'price',
      title: 'Цена',
      render: (offer: Offer) => formatPrice(offer.price),
    },
    {
      key: 'status',
      title: 'Статус',
      render: (offer: Offer) => (
        <Badge variant={offer.status === 'active' ? 'success' : 'warning'}>
          {offer.status === 'active' ? 'Активно' : 'В сделке'}
        </Badge>
      ),
    },
  ];

  const demandColumns = [
    {
      key: 'client',
      title: 'Клиент',
      render: (demand: Demand) => {
        const client = getClient(demand.clientId);
        return client ? getFullName(client.lastName, client.firstName, client.middleName) : '-';
      },
    },
    {
      key: 'type',
      title: 'Тип объекта',
      render: (demand: Demand) => (
        <Badge variant="info">{getPropertyTypeLabel(demand.propertyType)}</Badge>
      ),
    },
    {
      key: 'price',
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
      key: 'status',
      title: 'Статус',
      render: (demand: Demand) => (
        <Badge variant={demand.status === 'active' ? 'success' : 'warning'}>
          {demand.status === 'active' ? 'Активна' : 'Удовлетворена'}
        </Badge>
      ),
    },
  ];

  return (
    <PageWrapper
      title={getFullName(realtor.lastName, realtor.firstName, realtor.middleName)}
      subtitle={`Создан: ${formatDate(realtor.createdAt)}`}
    >
      <Button
        variant="ghost"
        className="mb-4"
        onClick={() => navigate('/realtors')}
      >
        <ArrowLeft className="w-4 h-4 mr-2" />
        К списку риэлторов
      </Button>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Информация о риэлторе */}
        <div className="lg:col-span-1">
          <Card>
            <CardHeader
              title="Информация"
              action={
                <Button
                  size="sm"
                  variant="ghost"
                  onClick={() => navigate(`/realtors/${realtor.id}/edit`)}
                >
                  <Edit2 className="w-4 h-4" />
                </Button>
              }
            />

            <div className="space-y-4">
              <div className="flex items-center gap-3">
                <div className="p-2 bg-purple-50 rounded-lg">
                  <Percent className="w-5 h-5 text-purple-600" />
                </div>
                <div>
                  <p className="text-sm text-gray-500">Доля от комиссии</p>
                  <p className="font-medium">
                    {realtor.commissionShare !== undefined
                      ? `${realtor.commissionShare}%`
                      : '45% (по умолчанию)'}
                  </p>
                </div>
              </div>

              <div className="pt-4 border-t border-gray-200">
                <div className="flex items-center justify-between text-sm">
                  <span className="text-gray-500">Предложений</span>
                  <span className="font-medium">{offers.length}</span>
                </div>
                <div className="flex items-center justify-between text-sm mt-2">
                  <span className="text-gray-500">Потребностей</span>
                  <span className="font-medium">{demands.length}</span>
                </div>
              </div>
            </div>
          </Card>
        </div>

        {/* Предложения и потребности */}
        <div className="lg:col-span-2 space-y-6">
          {/* Предложения */}
          <Card>
            <CardHeader
              title="Предложения риэлтора"
              subtitle={`Всего: ${offers.length}`}
            />

            <Table
              columns={offerColumns}
              data={offers}
              keyExtractor={(offer) => offer.id}
              onView={(offer) => navigate(`/offers/${offer.id}`)}
              emptyMessage="Нет предложений"
            />
          </Card>

          {/* Потребности */}
          <Card>
            <CardHeader
              title="Потребности риэлтора"
              subtitle={`Всего: ${demands.length}`}
            />

            <Table
              columns={demandColumns}
              data={demands}
              keyExtractor={(demand) => demand.id}
              onView={(demand) => navigate(`/demands/${demand.id}`)}
              emptyMessage="Нет потребностей"
            />
          </Card>
        </div>
      </div>
    </PageWrapper>
  );
};
