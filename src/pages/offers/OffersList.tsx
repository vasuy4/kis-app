import React, { useState, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { Plus } from 'lucide-react';
import { useStore } from '../../store';
import { PageWrapper } from '../../components/layout';
import { Button, Table, SearchInput, ConfirmModal, Badge, Select } from '../../components/ui';
import { useToast } from '../../components/ui/Toast';
import { Offer, PropertyType } from '../../types';
import { getShortAddress, getFullName, formatPrice, getPropertyTypeLabel } from '../../utils';

export const OffersList: React.FC = () => {
  const navigate = useNavigate();
  const { showToast } = useToast();
  const { offers, deleteOffer, getClient, getRealtor, getProperty } = useStore();

  const [searchQuery, setSearchQuery] = useState('');
  const [typeFilter, setTypeFilter] = useState<string>('');
  const [statusFilter, setStatusFilter] = useState<string>('');
  const [deleteModal, setDeleteModal] = useState<{ isOpen: boolean; offer: Offer | null }>({
    isOpen: false,
    offer: null,
  });

  const filteredOffers = useMemo(() => {
    let result = offers;

    // Фильтр по типу объекта
    if (typeFilter) {
      result = result.filter((o) => {
        const property = getProperty(o.propertyId);
        return property?.type === typeFilter;
      });
    }

    // Фильтр по статусу
    if (statusFilter) {
      result = result.filter((o) => o.status === statusFilter);
    }

    // Поиск по адресу
    if (searchQuery) {
      const query = searchQuery.toLowerCase();
      result = result.filter((o) => {
        const property = getProperty(o.propertyId);
        const client = getClient(o.clientId);
        const address = property ? getShortAddress(property.address).toLowerCase() : '';
        const clientName = client
          ? getFullName(client.lastName, client.firstName, client.middleName).toLowerCase()
          : '';
        return address.includes(query) || clientName.includes(query);
      });
    }

    return result;
  }, [offers, searchQuery, typeFilter, statusFilter, getProperty, getClient]);

  const typeOptions = [
    { value: '', label: 'Все типы' },
    { value: 'apartment', label: 'Квартира' },
    { value: 'house', label: 'Дом' },
    { value: 'land', label: 'Земельный участок' },
  ];

  const statusOptions = [
    { value: '', label: 'Все статусы' },
    { value: 'active', label: 'Активные' },
    { value: 'in_deal', label: 'В сделке' },
  ];

  const columns = [
    {
      key: 'property',
      title: 'Объект',
      render: (offer: Offer) => {
        const property = getProperty(offer.propertyId);
        return (
          <div>
            <span className="font-medium">
              {property ? getShortAddress(property.address) : '-'}
            </span>
            {property && (
              <Badge variant="info" size="sm" className="ml-2">
                {getPropertyTypeLabel(property.type)}
              </Badge>
            )}
          </div>
        );
      },
    },
    {
      key: 'client',
      title: 'Клиент',
      render: (offer: Offer) => {
        const client = getClient(offer.clientId);
        return client
          ? getFullName(client.lastName, client.firstName, client.middleName)
          : '-';
      },
    },
    {
      key: 'realtor',
      title: 'Риэлтор',
      render: (offer: Offer) => {
        const realtor = getRealtor(offer.realtorId);
        return realtor
          ? getFullName(realtor.lastName, realtor.firstName, realtor.middleName)
          : '-';
      },
    },
    {
      key: 'price',
      title: 'Цена',
      render: (offer: Offer) => (
        <span className="font-medium">{formatPrice(offer.price)}</span>
      ),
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

  const handleDelete = () => {
    if (!deleteModal.offer) return;

    const result = deleteOffer(deleteModal.offer.id);
    if (result.success) {
      showToast('Предложение успешно удалено', 'success');
    } else {
      showToast(result.error || 'Ошибка удаления', 'error');
    }
    setDeleteModal({ isOpen: false, offer: null });
  };

  return (
    <PageWrapper
      title="Предложения"
      subtitle={`Всего: ${offers.length}`}
      actions={
        <Button
          icon={<Plus className="w-4 h-4" />}
          onClick={() => navigate('/offers/new')}
        >
          Создать предложение
        </Button>
      }
    >
      <div className="space-y-4">
        <div className="flex gap-4 flex-wrap">
          <SearchInput
            value={searchQuery}
            onChange={setSearchQuery}
            placeholder="Поиск по адресу или клиенту..."
            className="w-64"
          />
          <Select
            options={typeOptions}
            value={typeFilter}
            onChange={setTypeFilter}
            placeholder="Тип объекта"
            className="w-48"
          />
          <Select
            options={statusOptions}
            value={statusFilter}
            onChange={setStatusFilter}
            placeholder="Статус"
            className="w-40"
          />
        </div>

        <Table
          columns={columns}
          data={filteredOffers}
          keyExtractor={(offer) => offer.id}
          onView={(offer) => navigate(`/offers/${offer.id}`)}
          onEdit={(offer) => navigate(`/offers/${offer.id}/edit`)}
          onDelete={(offer) => setDeleteModal({ isOpen: true, offer })}
          emptyMessage="Предложения не найдены"
        />
      </div>

      <ConfirmModal
        isOpen={deleteModal.isOpen}
        onClose={() => setDeleteModal({ isOpen: false, offer: null })}
        onConfirm={handleDelete}
        title="Удаление предложения"
        message="Вы уверены, что хотите удалить это предложение?"
        confirmText="Удалить"
        variant="danger"
      />
    </PageWrapper>
  );
};
