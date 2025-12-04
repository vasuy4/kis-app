import React from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { ArrowLeft, Edit2, MapPin, Home, Building2, Ruler, DoorOpen, Layers } from 'lucide-react';
import { useStore } from '../../store';
import { PageWrapper } from '../../components/layout';
import { Button, Card, CardHeader, Badge, Table } from '../../components/ui';
import { getShortAddress, getPropertyTypeLabel, formatPrice, formatDate, getFullName } from '../../utils';
import { Property, Offer } from '../../types';

export const PropertyDetails: React.FC = () => {
  const navigate = useNavigate();
  const { id } = useParams();
  const { getProperty, getOffersByProperty, getClient, getRealtor } = useStore();

  const property = id ? getProperty(id) : undefined;

  if (!property) {
    return (
      <PageWrapper title="Объект не найден">
        <div className="text-center py-12">
          <p className="text-gray-500 mb-4">Объект с таким ID не найден</p>
          <Button onClick={() => navigate('/properties')}>
            Вернуться к списку
          </Button>
        </div>
      </PageWrapper>
    );
  }

  const offers = getOffersByProperty(property.id);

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
      key: 'realtor',
      title: 'Риэлтор',
      render: (offer: Offer) => {
        const realtor = getRealtor(offer.realtorId);
        return realtor ? getFullName(realtor.lastName, realtor.firstName, realtor.middleName) : '-';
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

  const getPropertyIcon = (type: string) => {
    switch (type) {
      case 'apartment':
        return <Building2 className="w-5 h-5" />;
      case 'house':
        return <Home className="w-5 h-5" />;
      default:
        return <Ruler className="w-5 h-5" />;
    }
  };

  return (
    <PageWrapper
      title={getShortAddress(property.address)}
      subtitle={`Создан: ${formatDate(property.createdAt)}`}
    >
      <Button
        variant="ghost"
        className="mb-4"
        onClick={() => navigate('/properties')}
      >
        <ArrowLeft className="w-4 h-4 mr-2" />
        К списку объектов
      </Button>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Информация об объекте */}
        <div className="lg:col-span-1 space-y-6">
          <Card>
            <CardHeader
              title="Основные данные"
              action={
                <Button
                  size="sm"
                  variant="ghost"
                  onClick={() => navigate(`/properties/${property.id}/edit`)}
                >
                  <Edit2 className="w-4 h-4" />
                </Button>
              }
            />

            <div className="space-y-4">
              <div className="flex items-center gap-3">
                <div className="p-2 bg-blue-50 rounded-lg text-blue-600">
                  {getPropertyIcon(property.type)}
                </div>
                <div>
                  <p className="text-sm text-gray-500">Тип объекта</p>
                  <p className="font-medium">{getPropertyTypeLabel(property.type)}</p>
                </div>
              </div>

              {property.coordinates.latitude && property.coordinates.longitude && (
                <div className="flex items-center gap-3">
                  <div className="p-2 bg-green-50 rounded-lg">
                    <MapPin className="w-5 h-5 text-green-600" />
                  </div>
                  <div>
                    <p className="text-sm text-gray-500">Координаты</p>
                    <p className="font-medium text-sm">
                      {property.coordinates.latitude.toFixed(6)}, {property.coordinates.longitude.toFixed(6)}
                    </p>
                  </div>
                </div>
              )}
            </div>
          </Card>

          <Card>
            <CardHeader title="Характеристики" />

            <div className="space-y-3">
              {'area' in property && property.area && (
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2 text-gray-500">
                    <Ruler className="w-4 h-4" />
                    <span className="text-sm">Площадь</span>
                  </div>
                  <span className="font-medium">{property.area} м²</span>
                </div>
              )}

              {'rooms' in property && property.rooms && (
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2 text-gray-500">
                    <DoorOpen className="w-4 h-4" />
                    <span className="text-sm">Комнаты</span>
                  </div>
                  <span className="font-medium">{property.rooms}</span>
                </div>
              )}

              {property.type === 'apartment' && 'floor' in property && property.floor && (
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2 text-gray-500">
                    <Layers className="w-4 h-4" />
                    <span className="text-sm">Этаж</span>
                  </div>
                  <span className="font-medium">{property.floor}</span>
                </div>
              )}

              {property.type === 'house' && 'floors' in property && property.floors && (
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2 text-gray-500">
                    <Layers className="w-4 h-4" />
                    <span className="text-sm">Этажность</span>
                  </div>
                  <span className="font-medium">{property.floors}</span>
                </div>
              )}
            </div>
          </Card>
        </div>

        {/* Предложения */}
        <div className="lg:col-span-2">
          <Card>
            <CardHeader
              title="Предложения по объекту"
              subtitle={`Всего: ${offers.length}`}
              action={
                <Button
                  size="sm"
                  onClick={() => navigate(`/offers/new?propertyId=${property.id}`)}
                >
                  Создать предложение
                </Button>
              }
            />

            <Table
              columns={offerColumns}
              data={offers}
              keyExtractor={(offer) => offer.id}
              onView={(offer) => navigate(`/offers/${offer.id}`)}
              emptyMessage="Нет предложений по этому объекту"
            />
          </Card>
        </div>
      </div>
    </PageWrapper>
  );
};
