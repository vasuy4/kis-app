import React, { useState, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { Plus } from 'lucide-react';
import { useStore } from '../../store';
import { PageWrapper } from '../../components/layout';
import { Button, Table, SearchInput, ConfirmModal, Badge, Select } from '../../components/ui';
import { useToast } from '../../components/ui/Toast';
import { Deal } from '../../types';
import { getShortAddress, getFullName, formatPrice, getPropertyTypeLabel, formatDate } from '../../utils';

export const DealsList: React.FC = () => {
  const navigate = useNavigate();
  const { showToast } = useToast();
  const { deals, deleteDeal, getOffer, getDemand, getClient, getRealtor, getProperty } = useStore();

  const [searchQuery, setSearchQuery] = useState('');
  const [typeFilter, setTypeFilter] = useState<string>('');
  const [deleteModal, setDeleteModal] = useState<{ isOpen: boolean; deal: Deal | null }>({
    isOpen: false,
    deal: null,
  });

  const filteredDeals = useMemo(() => {
    let result = deals;

    // Фильтр по типу объекта
    if (typeFilter) {
      result = result.filter((d) => {
        const offer = getOffer(d.offerId);
        const property = offer ? getProperty(offer.propertyId) : undefined;
        return property?.type === typeFilter;
      });
    }

    // Поиск
    if (searchQuery) {
      const query = searchQuery.toLowerCase();
      result = result.filter((d) => {
        const offer = getOffer(d.offerId);
        const demand = getDemand(d.demandId);
        const property = offer ? getProperty(offer.propertyId) : undefined;
        const sellerClient = offer ? getClient(offer.clientId) : undefined;
        const buyerClient = demand ? getClient(demand.clientId) : undefined;

        const address = property ? getShortAddress(property.address).toLowerCase() : '';
        const sellerName = sellerClient
          ? getFullName(sellerClient.lastName, sellerClient.firstName, sellerClient.middleName).toLowerCase()
          : '';
        const buyerName = buyerClient
          ? getFullName(buyerClient.lastName, buyerClient.firstName, buyerClient.middleName).toLowerCase()
          : '';

        return address.includes(query) || sellerName.includes(query) || buyerName.includes(query);
      });
    }

    return result;
  }, [deals, searchQuery, typeFilter, getOffer, getDemand, getClient, getProperty]);

  const typeOptions = [
    { value: '', label: 'Все типы' },
    { value: 'apartment', label: 'Квартира' },
    { value: 'house', label: 'Дом' },
    { value: 'land', label: 'Земельный участок' },
  ];

  const columns = [
    {
      key: 'date',
      title: 'Дата',
      render: (deal: Deal) => formatDate(deal.createdAt),
    },
    {
      key: 'property',
      title: 'Объект',
      render: (deal: Deal) => {
        const offer = getOffer(deal.offerId);
        const property = offer ? getProperty(offer.propertyId) : undefined;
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
      key: 'seller',
      title: 'Продавец',
      render: (deal: Deal) => {
        const offer = getOffer(deal.offerId);
        const client = offer ? getClient(offer.clientId) : undefined;
        return client
          ? getFullName(client.lastName, client.firstName, client.middleName)
          : '-';
      },
    },
    {
      key: 'buyer',
      title: 'Покупатель',
      render: (deal: Deal) => {
        const demand = getDemand(deal.demandId);
        const client = demand ? getClient(demand.clientId) : undefined;
        return client
          ? getFullName(client.lastName, client.firstName, client.middleName)
          : '-';
      },
    },
    {
      key: 'price',
      title: 'Сумма',
      render: (deal: Deal) => {
        const offer = getOffer(deal.offerId);
        return offer ? (
          <span className="font-medium">{formatPrice(offer.price)}</span>
        ) : (
          '-'
        );
      },
    },
  ];

  const handleDelete = () => {
    if (!deleteModal.deal) return;

    deleteDeal(deleteModal.deal.id);
    showToast('Сделка успешно удалена', 'success');
    setDeleteModal({ isOpen: false, deal: null });
  };

  return (
    <PageWrapper
      title="Сделки"
      subtitle={`Всего: ${deals.length}`}
      actions={
        <Button
          icon={<Plus className="w-4 h-4" />}
          onClick={() => navigate('/deals/new')}
        >
          Создать сделку
        </Button>
      }
    >
      <div className="space-y-4">
        <div className="flex gap-4 flex-wrap">
          <SearchInput
            value={searchQuery}
            onChange={setSearchQuery}
            placeholder="Поиск по адресу или участникам..."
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
          data={filteredDeals}
          keyExtractor={(deal) => deal.id}
          onView={(deal) => navigate(`/deals/${deal.id}`)}
          onDelete={(deal) => setDeleteModal({ isOpen: true, deal })}
          emptyMessage="Сделки не найдены"
        />
      </div>

      <ConfirmModal
        isOpen={deleteModal.isOpen}
        onClose={() => setDeleteModal({ isOpen: false, deal: null })}
        onConfirm={handleDelete}
        title="Удаление сделки"
        message="Вы уверены, что хотите удалить эту сделку? Связанные предложение и потребность станут снова активными."
        confirmText="Удалить"
        variant="danger"
      />
    </PageWrapper>
  );
};
