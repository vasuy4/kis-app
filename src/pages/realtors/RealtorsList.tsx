import React, { useState, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { Plus } from 'lucide-react';
import { useStore } from '../../store';
import { PageWrapper } from '../../components/layout';
import { Button, Table, SearchInput, ConfirmModal } from '../../components/ui';
import { useToast } from '../../components/ui/Toast';
import { Realtor } from '../../types';
import { getFullName, fuzzySearchByName } from '../../utils';

export const RealtorsList: React.FC = () => {
  const navigate = useNavigate();
  const { showToast } = useToast();
  const { realtors, deleteRealtor, getOffersByRealtor, getDemandsByRealtor } = useStore();

  const [searchQuery, setSearchQuery] = useState('');
  const [deleteModal, setDeleteModal] = useState<{ isOpen: boolean; realtor: Realtor | null }>({
    isOpen: false,
    realtor: null,
  });

  const filteredRealtors = useMemo(() => {
    return fuzzySearchByName(realtors, searchQuery);
  }, [realtors, searchQuery]);

  const columns = [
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
      render: (realtor: Realtor) => (
        <span>{realtor.commissionShare !== undefined ? `${realtor.commissionShare}%` : '45% (по умолчанию)'}</span>
      ),
    },
    {
      key: 'offers',
      title: 'Предложения',
      render: (realtor: Realtor) => getOffersByRealtor(realtor.id).length,
    },
    {
      key: 'demands',
      title: 'Потребности',
      render: (realtor: Realtor) => getDemandsByRealtor(realtor.id).length,
    },
  ];

  const handleDelete = () => {
    if (!deleteModal.realtor) return;

    const result = deleteRealtor(deleteModal.realtor.id);
    if (result.success) {
      showToast('Риэлтор успешно удален', 'success');
    } else {
      showToast(result.error || 'Ошибка удаления', 'error');
    }
    setDeleteModal({ isOpen: false, realtor: null });
  };

  return (
    <PageWrapper
      title="Риэлторы"
      subtitle={`Всего: ${realtors.length}`}
      actions={
        <Button
          icon={<Plus className="w-4 h-4" />}
          onClick={() => navigate('/realtors/new')}
        >
          Добавить риэлтора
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
          data={filteredRealtors}
          keyExtractor={(realtor) => realtor.id}
          onView={(realtor) => navigate(`/realtors/${realtor.id}`)}
          onEdit={(realtor) => navigate(`/realtors/${realtor.id}/edit`)}
          onDelete={(realtor) => setDeleteModal({ isOpen: true, realtor })}
          emptyMessage="Риэлторы не найдены"
        />
      </div>

      <ConfirmModal
        isOpen={deleteModal.isOpen}
        onClose={() => setDeleteModal({ isOpen: false, realtor: null })}
        onConfirm={handleDelete}
        title="Удаление риэлтора"
        message={`Вы уверены, что хотите удалить риэлтора "${
          deleteModal.realtor
            ? getFullName(
                deleteModal.realtor.lastName,
                deleteModal.realtor.firstName,
                deleteModal.realtor.middleName
              )
            : ''
        }"?`}
        confirmText="Удалить"
        variant="danger"
      />
    </PageWrapper>
  );
};
