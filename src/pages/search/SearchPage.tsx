import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Search, Users, UserCheck, Building2, MapPin, Plus, X } from 'lucide-react';
import { useStore } from '../../store';
import { PageWrapper } from '../../components/layout';
import { Button, Card, CardHeader, Input, SearchInput, Table, Badge, Select } from '../../components/ui';
import {
  getFullName,
  getShortAddress,
  getPropertyTypeLabel,
  formatPrice,
  fuzzySearchByName,
  fuzzySearchByAddress,
  searchPropertiesInPolygon,
} from '../../utils';
import { Client, Realtor, Property, Coordinates } from '../../types';

type SearchTab = 'clients' | 'realtors' | 'properties' | 'polygon';

export const SearchPage: React.FC = () => {
  const navigate = useNavigate();
  const { clients, realtors, properties } = useStore();

  const [activeTab, setActiveTab] = useState<SearchTab>('clients');
  const [searchQuery, setSearchQuery] = useState('');
  const [polygonPoints, setPolygonPoints] = useState<Coordinates[]>([]);
  const [newPoint, setNewPoint] = useState({ lat: '', lon: '' });

  // Результаты поиска
  const searchResults = {
    clients: fuzzySearchByName(clients, searchQuery),
    realtors: fuzzySearchByName(realtors, searchQuery),
    properties: fuzzySearchByAddress(properties, searchQuery),
    polygon: polygonPoints.length >= 3
      ? searchPropertiesInPolygon(properties, polygonPoints)
      : [],
  };

  const tabs = [
    { id: 'clients' as const, label: 'Клиенты', icon: Users },
    { id: 'realtors' as const, label: 'Риэлторы', icon: UserCheck },
    { id: 'properties' as const, label: 'Объекты по адресу', icon: Building2 },
    { id: 'polygon' as const, label: 'Объекты в районе', icon: MapPin },
  ];

  const clientColumns = [
    {
      key: 'name',
      title: 'ФИО',
      render: (client: Client) => (
        <span className="font-medium">
          {getFullName(client.lastName, client.firstName, client.middleName)}
        </span>
      ),
    },
    { key: 'phone', title: 'Телефон', render: (c: Client) => c.phone || '-' },
    { key: 'email', title: 'Email', render: (c: Client) => c.email || '-' },
  ];

  const realtorColumns = [
    {
      key: 'name',
      title: 'ФИО',
      render: (realtor: Realtor) => (
        <span className="font-medium">
          {getFullName(realtor.lastName, realtor.firstName, realtor.middleName)}
        </span>
      ),
    },
    {
      key: 'commission',
      title: 'Доля комиссии',
      render: (r: Realtor) => `${r.commissionShare ?? 45}%`,
    },
  ];

  const propertyColumns = [
    {
      key: 'type',
      title: 'Тип',
      render: (property: Property) => (
        <Badge variant="info">{getPropertyTypeLabel(property.type)}</Badge>
      ),
    },
    {
      key: 'address',
      title: 'Адрес',
      render: (property: Property) => (
        <span className="font-medium">{getShortAddress(property.address)}</span>
      ),
    },
    {
      key: 'area',
      title: 'Площадь',
      render: (property: Property) =>
        'area' in property && property.area ? `${property.area} м²` : '-',
    },
    {
      key: 'coordinates',
      title: 'Координаты',
      render: (property: Property) =>
        property.coordinates.latitude && property.coordinates.longitude
          ? `${property.coordinates.latitude.toFixed(4)}, ${property.coordinates.longitude.toFixed(4)}`
          : '-',
    },
  ];

  const addPolygonPoint = () => {
    const lat = parseFloat(newPoint.lat);
    const lon = parseFloat(newPoint.lon);

    if (isNaN(lat) || isNaN(lon)) return;
    if (lat < -90 || lat > 90 || lon < -180 || lon > 180) return;

    setPolygonPoints([...polygonPoints, { latitude: lat, longitude: lon }]);
    setNewPoint({ lat: '', lon: '' });
  };

  const removePolygonPoint = (index: number) => {
    setPolygonPoints(polygonPoints.filter((_, i) => i !== index));
  };

  return (
    <PageWrapper
      title="Поиск и подбор"
      subtitle="Нечеткий поиск клиентов, риэлторов и объектов недвижимости"
    >
      {/* Вкладки */}
      <div className="flex gap-2 mb-6 flex-wrap">
        {tabs.map((tab) => (
          <button
            key={tab.id}
            onClick={() => {
              setActiveTab(tab.id);
              setSearchQuery('');
            }}
            className={`flex items-center gap-2 px-4 py-2 rounded-lg transition-colors ${
              activeTab === tab.id
                ? 'bg-blue-600 text-white'
                : 'bg-white text-gray-700 hover:bg-gray-100 border border-gray-200'
            }`}
          >
            <tab.icon className="w-4 h-4" />
            {tab.label}
          </button>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
        {/* Панель поиска */}
        <div className="lg:col-span-1">
          <Card>
            <CardHeader
              title="Параметры поиска"
              action={<Search className="w-5 h-5 text-gray-400" />}
            />

            {activeTab !== 'polygon' ? (
              <div className="space-y-4">
                <SearchInput
                  value={searchQuery}
                  onChange={setSearchQuery}
                  placeholder={
                    activeTab === 'clients' || activeTab === 'realtors'
                      ? 'Введите ФИО...'
                      : 'Введите адрес...'
                  }
                />

                <div className="text-sm text-gray-500">
                  <p className="mb-2">Нечеткий поиск учитывает:</p>
                  <ul className="list-disc pl-4 space-y-1">
                    {activeTab === 'clients' || activeTab === 'realtors' ? (
                      <>
                        <li>Частичное совпадение</li>
                        <li>Опечатки (до 3 символов)</li>
                      </>
                    ) : (
                      <>
                        <li>Город и улицу (до 3 символов)</li>
                        <li>Номера дома/квартиры (до 1 символа)</li>
                      </>
                    )}
                  </ul>
                </div>
              </div>
            ) : (
              <div className="space-y-4">
                <p className="text-sm text-gray-500">
                  Добавьте точки полигона (минимум 3) для поиска объектов в районе
                </p>

                <div className="space-y-2">
                  {polygonPoints.map((point, index) => (
                    <div
                      key={index}
                      className="flex items-center justify-between p-2 bg-gray-50 rounded-lg"
                    >
                      <span className="text-sm">
                        {index + 1}. ({point.latitude?.toFixed(4)}, {point.longitude?.toFixed(4)})
                      </span>
                      <button
                        onClick={() => removePolygonPoint(index)}
                        className="p-1 text-red-500 hover:bg-red-50 rounded"
                      >
                        <X className="w-4 h-4" />
                      </button>
                    </div>
                  ))}
                </div>

                <div className="grid grid-cols-2 gap-2">
                  <Input
                    label="Широта"
                    type="number"
                    step="any"
                    value={newPoint.lat}
                    onChange={(e) => setNewPoint({ ...newPoint, lat: e.target.value })}
                    placeholder="55.7558"
                  />
                  <Input
                    label="Долгота"
                    type="number"
                    step="any"
                    value={newPoint.lon}
                    onChange={(e) => setNewPoint({ ...newPoint, lon: e.target.value })}
                    placeholder="37.6173"
                  />
                </div>

                <Button
                  size="sm"
                  onClick={addPolygonPoint}
                  className="w-full"
                  disabled={!newPoint.lat || !newPoint.lon}
                >
                  <Plus className="w-4 h-4 mr-1" />
                  Добавить точку
                </Button>

                {polygonPoints.length > 0 && (
                  <Button
                    size="sm"
                    variant="secondary"
                    onClick={() => setPolygonPoints([])}
                    className="w-full"
                  >
                    Очистить полигон
                  </Button>
                )}
              </div>
            )}
          </Card>
        </div>

        {/* Результаты */}
        <div className="lg:col-span-3">
          <Card>
            <CardHeader
              title="Результаты поиска"
              subtitle={`Найдено: ${searchResults[activeTab].length}`}
            />

            {activeTab === 'clients' && (
              <Table
                columns={clientColumns}
                data={searchResults.clients}
                keyExtractor={(c) => c.id}
                onView={(c) => navigate(`/clients/${c.id}`)}
                emptyMessage={searchQuery ? 'Клиенты не найдены' : 'Введите запрос для поиска'}
              />
            )}

            {activeTab === 'realtors' && (
              <Table
                columns={realtorColumns}
                data={searchResults.realtors}
                keyExtractor={(r) => r.id}
                onView={(r) => navigate(`/realtors/${r.id}`)}
                emptyMessage={searchQuery ? 'Риэлторы не найдены' : 'Введите запрос для поиска'}
              />
            )}

            {activeTab === 'properties' && (
              <Table
                columns={propertyColumns}
                data={searchResults.properties}
                keyExtractor={(p) => p.id}
                onView={(p) => navigate(`/properties/${p.id}`)}
                emptyMessage={searchQuery ? 'Объекты не найдены' : 'Введите адрес для поиска'}
              />
            )}

            {activeTab === 'polygon' && (
              <Table
                columns={propertyColumns}
                data={searchResults.polygon}
                keyExtractor={(p) => p.id}
                onView={(p) => navigate(`/properties/${p.id}`)}
                emptyMessage={
                  polygonPoints.length < 3
                    ? 'Добавьте минимум 3 точки для полигона'
                    : 'Объекты в указанном районе не найдены'
                }
              />
            )}
          </Card>
        </div>
      </div>
    </PageWrapper>
  );
};
