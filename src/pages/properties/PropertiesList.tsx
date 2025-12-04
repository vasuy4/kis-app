import React, { useState, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { Plus, MapPin } from 'lucide-react';
import { useStore } from '../../store';
import { PageWrapper } from '../../components/layout';
import { Button, Table, SearchInput, ConfirmModal, Badge, Select } from '../../components/ui';
import { useToast } from '../../components/ui/Toast';
import { Property, PropertyType } from '../../types';
import { getShortAddress, getPropertyTypeLabel, fuzzySearchByAddress } from '../../utils';

export const PropertiesList: React.FC = () => {
  const navigate = useNavigate();
  const { showToast } = useToast();
  const { properties, deleteProperty, getOffersByProperty } = useStore();

  const [searchQuery, setSearchQuery] = useState('');
  const [typeFilter, setTypeFilter] = useState<string>('');
  const [deleteModal, setDeleteModal] = useState<{ isOpen: boolean; property: Property | null }>({
    isOpen: false,
    property: null,
  });

  const filteredProperties = useMemo(() => {
    let result = properties;

    // Фильтр по типу
    if (typeFilter) {
      result = result.filter((p) => p.type === typeFilter);
    }

    // Нечеткий поиск по адресу
    if (searchQuery) {
      result = fuzzySearchByAddress(result, searchQuery);
    }

    return result;
  }, [properties, searchQuery, typeFilter]);

  const typeOptions = [
    { value: '', label: 'Все типы' },
    { value: 'apartment', label: 'Квартира' },
    { value: 'house', label: 'Дом' },
    { value: 'land', label: 'Земельный участок' },
  ];

  const getArea = (property: Property): string => {
    if ('area' in property && property.area) {
      return `${property.area} м²`;
    }
    return '-';
  };

  const columns = [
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
      render: (property: Property) => getArea(property),
    },
    {
      key: 'coordinates',
      title: 'Координаты',
      render: (property: Property) =>
        property.coordinates.latitude && property.coordinates.longitude ? (
          <div className="flex items-center gap-1 text-green-600">
            <MapPin className="w-4 h-4" />
            <span className="text-xs">Есть</span>
          </div>
        ) : (
          <span className="text-gray-400">-</span>
        ),
    },
    {
      key: 'offers',
      title: 'Предложения',
      render: (property: Property) => getOffersByProperty(property.id).length,
    },
  ];

  const handleDelete = () => {
    if (!deleteModal.property) return;

    const result = deleteProperty(deleteModal.property.id);
    if (result.success) {
      showToast('Объект успешно удален', 'success');
    } else {
      showToast(result.error || 'Ошибка удаления', 'error');
    }
    setDeleteModal({ isOpen: false, property: null });
  };

  return (
    <PageWrapper
      title="Объекты недвижимости"
      subtitle={`Всего: ${properties.length}`}
      actions={
        <Button
          icon={<Plus className="w-4 h-4" />}
          onClick={() => navigate('/properties/new')}
        >
          Добавить объект
        </Button>
      }
    >
      <div className="space-y-4">
        <div className="flex gap-4 flex-wrap">
          <SearchInput
            value={searchQuery}
            onChange={setSearchQuery}
            placeholder="Поиск по адресу..."
            className="w-64"
          />
          <Select
            options={typeOptions}
            value={typeFilter}
            onChange={setTypeFilter}
            placeholder="Тип объекта"
            className="w-48"
          />
        </div>

        <Table
          columns={columns}
          data={filteredProperties}
          keyExtractor={(property) => property.id}
          onView={(property) => navigate(`/properties/${property.id}`)}
          onEdit={(property) => navigate(`/properties/${property.id}/edit`)}
          onDelete={(property) => setDeleteModal({ isOpen: true, property })}
          emptyMessage="Объекты не найдены"
        />
      </div>

      <ConfirmModal
        isOpen={deleteModal.isOpen}
        onClose={() => setDeleteModal({ isOpen: false, property: null })}
        onConfirm={handleDelete}
        title="Удаление объекта"
        message={`Вы уверены, что хотите удалить объект "${
          deleteModal.property ? getShortAddress(deleteModal.property.address) : ''
        }"?`}
        confirmText="Удалить"
        variant="danger"
      />
    </PageWrapper>
  );
};
