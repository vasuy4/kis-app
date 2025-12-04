import React, { useState, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { Plus } from 'lucide-react';
import { useStore } from '../../store';
import { PageWrapper } from '../../components/layout';
import { Button, Table, SearchInput, ConfirmModal, Badge, Select } from '../../components/ui';
import { useToast } from '../../components/ui/Toast';
import { Demand } from '../../types';
import { getShortAddress, getFullName, formatPrice, getPropertyTypeLabel } from '../../utils';

export const DemandsList: React.FC = () => {
  const navigate = useNavigate();
  const { showToast } = useToast();
  const { demands, deleteDemand, getClient, getRealtor } = useStore();

  const [searchQuery, setSearchQuery] = useState('');
  const [typeFilter, setTypeFilter] = useState<string>('');
  const [statusFilter, setStatusFilter] = useState<string>('');
  const [deleteModal, setDeleteModal] = useState<{ isOpen: boolean; demand: Demand | null }>({
    isOpen: false,
    demand: null,
  });

  const filteredDemands = useMemo(() => {
    let result = demands;

    // Фильтр по типу объекта
    if (typeFilter) {
      result = result.filter((d) => d.propertyType === typeFilter);
    }

    // Фильтр по статусу
    if (statusFilter) {
      result = result.filter((d) => d.status === statusFilter);
    }

    // Поиск
    if (searchQuery) {
      const query = searchQuery.toLowerCase();
      result = result.filter((d) => {
        const client = getClient(d.clientId);
        const clientName = client
          ? getFullName(client.lastName, client.firstName, client.middleName).toLowerCase()
          : '';
        const address = getShortAddress(d.address).toLowerCase();
        return clientName.includes(query) || address.includes(query);
      });
    }

    return result;
  }, [demands, searchQuery, typeFilter, statusFilter, getClient]);

  const typeOptions = [
    { value: '', label: 'Все типы' },
    { value: 'apartment', label: 'Квартира' },
    { value: 'house', label: 'Дом' },
    { value: 'land', label: 'Земельный участок' },
  ];

  const statusOptions = [
    { value: '', label: 'Все статусы' },
    { value: 'active', label: 'Активные' },
    { value: 'satisfied', label: 'Удовлетворенные' },
  ];

  const columns = [
    {
      key: 'client',
      title: 'Клиент',
      render: (demand: Demand) => {
        const client = getClient(demand.clientId);
        return (
          <span className="font-medium">
            {client
              ? getFullName(client.lastName, client.firstName, client.middleName)
              : '-'}
          </span>
        );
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
      key: 'address',
      title: 'Адрес',
      render: (demand: Demand) => getShortAddress(demand.address) || 'Любой',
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
      key: 'status',
      title: 'Статус',
      render: (demand: Demand) => (
        <Badge variant={demand.status === 'active' ? 'success' : 'warning'}>
          {demand.status === 'active' ? 'Активна' : 'Удовлетворена'}
        </Badge>
      ),
    },
  ];

  const handleDelete = () => {
    if (!deleteModal.demand) return;

    const result = deleteDemand(deleteModal.demand.id);
    if (result.success) {
      showToast('Потребность успешно удалена', 'success');
    } else {
      showToast(result.error || 'Ошибка удаления', 'error');
    }
    setDeleteModal({ isOpen: false, demand: null });
  };

  return (
    <PageWrapper
      title="Потребности"
      subtitle={`Всего: ${demands.length}`}
      actions={
        <Button
          icon={<Plus className="w-4 h-4" />}
          onClick={() => navigate('/demands/new')}
        >
          Создать потребность
        </Button>
      }
    >
      <div className="space-y-4">
        <div className="flex gap-4 flex-wrap">
          <SearchInput
            value={searchQuery}
            onChange={setSearchQuery}
            placeholder="Поиск по клиенту или адресу..."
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
            className="w-48"
          />
        </div>

        <Table
          columns={columns}
          data={filteredDemands}
          keyExtractor={(demand) => demand.id}
          onView={(demand) => navigate(`/demands/${demand.id}`)}
          onEdit={(demand) => navigate(`/demands/${demand.id}/edit`)}
          onDelete={(demand) => setDeleteModal({ isOpen: true, demand })}
          emptyMessage="Потребности не найдены"
        />
      </div>

      <ConfirmModal
        isOpen={deleteModal.isOpen}
        onClose={() => setDeleteModal({ isOpen: false, demand: null })}
        onConfirm={handleDelete}
        title="Удаление потребности"
        message="Вы уверены, что хотите удалить эту потребность?"
        confirmText="Удалить"
        variant="danger"
      />
    </PageWrapper>
  );
};
