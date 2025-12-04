import React, { useState, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { Plus } from 'lucide-react';
import { useStore } from '../../store';
import { PageWrapper } from '../../components/layout';
import { Button, Table, SearchInput, ConfirmModal } from '../../components/ui';
import { useToast } from '../../components/ui/Toast';
import { Client } from '../../types';
import { getFullName, fuzzySearchByName } from '../../utils';

export const ClientsList: React.FC = () => {
  const navigate = useNavigate();
  const { showToast } = useToast();
  const { clients, deleteClient, getOffersByClient, getDemandsByClient } = useStore();

  const [searchQuery, setSearchQuery] = useState('');
  const [deleteModal, setDeleteModal] = useState<{ isOpen: boolean; client: Client | null }>({
    isOpen: false,
    client: null,
  });

  const filteredClients = useMemo(() => {
    return fuzzySearchByName(clients, searchQuery);
  }, [clients, searchQuery]);

  const columns = [
    {
      key: 'name',
      title: 'ФИО',
      render: (client: Client) => (
        <span className="font-medium">
          {getFullName(client.lastName, client.firstName, client.middleName)}
        </span>
      ),
    },
    {
      key: 'phone',
      title: 'Телефон',
      render: (client: Client) => client.phone || '-',
    },
    {
      key: 'email',
      title: 'Email',
      render: (client: Client) => client.email || '-',
    },
    {
      key: 'offers',
      title: 'Предложения',
      render: (client: Client) => getOffersByClient(client.id).length,
    },
    {
      key: 'demands',
      title: 'Потребности',
      render: (client: Client) => getDemandsByClient(client.id).length,
    },
  ];

  const handleDelete = () => {
    if (!deleteModal.client) return;

    const result = deleteClient(deleteModal.client.id);
    if (result.success) {
      showToast('Клиент успешно удален', 'success');
    } else {
      showToast(result.error || 'Ошибка удаления', 'error');
    }
    setDeleteModal({ isOpen: false, client: null });
  };

  return (
    <PageWrapper
      title="Клиенты"
      subtitle={`Всего: ${clients.length}`}
      actions={
        <Button
          icon={<Plus className="w-4 h-4" />}
          onClick={() => navigate('/clients/new')}
        >
          Добавить клиента
        </Button>
      }
    >
      <div className="space-y-4">
        <SearchInput
          value={searchQuery}
          onChange={setSearchQuery}
          placeholder="Поиск по ФИО (с нечетким поиском)..."
          className="max-w-md"
        />

        <Table
          columns={columns}
          data={filteredClients}
          keyExtractor={(client) => client.id}
          onView={(client) => navigate(`/clients/${client.id}`)}
          onEdit={(client) => navigate(`/clients/${client.id}/edit`)}
          onDelete={(client) => setDeleteModal({ isOpen: true, client })}
          emptyMessage="Клиенты не найдены"
        />
      </div>

      <ConfirmModal
        isOpen={deleteModal.isOpen}
        onClose={() => setDeleteModal({ isOpen: false, client: null })}
        onConfirm={handleDelete}
        title="Удаление клиента"
        message={`Вы уверены, что хотите удалить клиента "${
          deleteModal.client
            ? getFullName(
                deleteModal.client.lastName,
                deleteModal.client.firstName,
                deleteModal.client.middleName
              )
            : ''
        }"?`}
        confirmText="Удалить"
        variant="danger"
      />
    </PageWrapper>
  );
};
