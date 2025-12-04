import React from 'react';
import { useNavigate, useParams, Link } from 'react-router-dom';
import { ArrowLeft, Edit2, Phone, Mail, Tag, ShoppingCart } from 'lucide-react';
import { useStore } from '../../store';
import { PageWrapper } from '../../components/layout';
import { Button, Card, CardHeader, Badge, Table } from '../../components/ui';
import { getFullName, getShortAddress, formatPrice, getPropertyTypeLabel, formatDate } from '../../utils';
import { Offer, Demand } from '../../types';

export const ClientDetails: React.FC = () => {
  const navigate = useNavigate();
  const { id } = useParams();
  const { getClient, getOffersByClient, getDemandsByClient, getProperty, getRealtor } = useStore();

  const client = id ? getClient(id) : undefined;

  if (!client) {
    return (
      <PageWrapper title="Клиент не найден">
        <div className="text-center py-12">
          <p className="text-gray-500 mb-4">Клиент с таким ID не найден</p>
          <Button onClick={() => navigate('/clients')}>
            Вернуться к списку
          </Button>
        </div>
      </PageWrapper>
    );
  }

  const offers = getOffersByClient(client.id);
  const demands = getDemandsByClient(client.id);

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
      key: 'type',
      title: 'Тип',
      render: (offer: Offer) => {
        const property = getProperty(offer.propertyId);
        return property ? (
          <Badge variant="info">{getPropertyTypeLabel(property.type)}</Badge>
        ) : '-';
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
      key: 'type',
      title: 'Тип объекта',
      render: (demand: Demand) => (
        <Badge variant="info">{getPropertyTypeLabel(demand.propertyType)}</Badge>
      ),
    },
    {
      key: 'address',
      title: 'Адрес',
      render: (demand: Demand) => getShortAddress(demand.address),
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
      title={getFullName(client.lastName, client.firstName, client.middleName)}
      subtitle={`Создан: ${formatDate(client.createdAt)}`}
    >
      <Button
        variant="ghost"
        className="mb-4"
        onClick={() => navigate('/clients')}
      >
        <ArrowLeft className="w-4 h-4 mr-2" />
        К списку клиентов
      </Button>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Информация о клиенте */}
        <div className="lg:col-span-1">
          <Card>
            <CardHeader
              title="Контактные данные"
              action={
                <Button
                  size="sm"
                  variant="ghost"
                  onClick={() => navigate(`/clients/${client.id}/edit`)}
                >
                  <Edit2 className="w-4 h-4" />
                </Button>
              }
            />

            <div className="space-y-4">
              {client.phone && (
                <div className="flex items-center gap-3">
                  <div className="p-2 bg-blue-50 rounded-lg">
                    <Phone className="w-5 h-5 text-blue-600" />
                  </div>
                  <div>
                    <p className="text-sm text-gray-500">Телефон</p>
                    <p className="font-medium">{client.phone}</p>
                  </div>
                </div>
              )}

              {client.email && (
                <div className="flex items-center gap-3">
                  <div className="p-2 bg-green-50 rounded-lg">
                    <Mail className="w-5 h-5 text-green-600" />
                  </div>
                  <div>
                    <p className="text-sm text-gray-500">Email</p>
                    <p className="font-medium">{client.email}</p>
                  </div>
                </div>
              )}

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
              title="Предложения клиента"
              subtitle={`Всего: ${offers.length}`}
              action={
                <Button
                  size="sm"
                  onClick={() => navigate(`/offers/new?clientId=${client.id}`)}
                >
                  <Tag className="w-4 h-4 mr-1" />
                  Добавить
                </Button>
              }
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
              title="Потребности клиента"
              subtitle={`Всего: ${demands.length}`}
              action={
                <Button
                  size="sm"
                  onClick={() => navigate(`/demands/new?clientId=${client.id}`)}
                >
                  <ShoppingCart className="w-4 h-4 mr-1" />
                  Добавить
                </Button>
              }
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
