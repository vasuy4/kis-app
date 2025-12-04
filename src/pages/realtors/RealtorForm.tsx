import React, { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import { useStore } from '../../store';
import { PageWrapper } from '../../components/layout';
import { Button, Input, Card } from '../../components/ui';
import { useToast } from '../../components/ui/Toast';
import { RealtorFormData } from '../../types';

export const RealtorForm: React.FC = () => {
  const navigate = useNavigate();
  const { id } = useParams();
  const { showToast } = useToast();
  const { addRealtor, updateRealtor, getRealtor } = useStore();

  const isEdit = Boolean(id);
  const existingRealtor = id ? getRealtor(id) : undefined;

  const [formData, setFormData] = useState({
    lastName: '',
    firstName: '',
    middleName: '',
    commissionShare: '',
  });

  const [errors, setErrors] = useState<Record<string, string>>({});

  useEffect(() => {
    if (existingRealtor) {
      setFormData({
        lastName: existingRealtor.lastName,
        firstName: existingRealtor.firstName,
        middleName: existingRealtor.middleName,
        commissionShare: existingRealtor.commissionShare?.toString() || '',
      });
    }
  }, [existingRealtor]);

  const handleChange = (field: string, value: string) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
    setErrors((prev) => ({ ...prev, [field]: '' }));
  };

  const validate = (): boolean => {
    const newErrors: Record<string, string> = {};

    if (!formData.lastName.trim()) {
      newErrors.lastName = 'Фамилия обязательна';
    }
    if (!formData.firstName.trim()) {
      newErrors.firstName = 'Имя обязательно';
    }
    if (!formData.middleName.trim()) {
      newErrors.middleName = 'Отчество обязательно';
    }

    if (formData.commissionShare) {
      const share = parseFloat(formData.commissionShare);
      if (isNaN(share) || share < 0 || share > 100) {
        newErrors.commissionShare = 'Доля должна быть от 0 до 100';
      }
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    if (!validate()) return;

    const realtorData: RealtorFormData = {
      lastName: formData.lastName,
      firstName: formData.firstName,
      middleName: formData.middleName,
      commissionShare: formData.commissionShare
        ? parseFloat(formData.commissionShare)
        : undefined,
    };

    if (isEdit && id) {
      updateRealtor(id, realtorData);
      showToast('Риэлтор успешно обновлен', 'success');
    } else {
      const newRealtor = addRealtor(realtorData);
      showToast('Риэлтор успешно создан', 'success');
      navigate(`/realtors/${newRealtor.id}`);
      return;
    }

    navigate('/realtors');
  };

  return (
    <PageWrapper
      title={isEdit ? 'Редактирование риэлтора' : 'Новый риэлтор'}
      subtitle={isEdit ? 'Измените данные риэлтора' : 'Заполните данные нового риэлтора'}
    >
      <div className="max-w-2xl">
        <Button
          variant="ghost"
          className="mb-4"
          onClick={() => navigate(-1)}
        >
          <ArrowLeft className="w-4 h-4 mr-2" />
          Назад
        </Button>

        <Card>
          <form onSubmit={handleSubmit} className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <Input
                label="Фамилия"
                value={formData.lastName}
                onChange={(e) => handleChange('lastName', e.target.value)}
                placeholder="Петров"
                error={errors.lastName}
                required
              />
              <Input
                label="Имя"
                value={formData.firstName}
                onChange={(e) => handleChange('firstName', e.target.value)}
                placeholder="Петр"
                error={errors.firstName}
                required
              />
              <Input
                label="Отчество"
                value={formData.middleName}
                onChange={(e) => handleChange('middleName', e.target.value)}
                placeholder="Петрович"
                error={errors.middleName}
                required
              />
            </div>

            <Input
              label="Доля от комиссии (%)"
              type="number"
              min="0"
              max="100"
              step="0.01"
              value={formData.commissionShare}
              onChange={(e) => handleChange('commissionShare', e.target.value)}
              placeholder="45"
              error={errors.commissionShare}
              helperText="Если не указана, используется 45% по умолчанию"
            />

            <div className="flex gap-3 pt-4">
              <Button type="submit">
                {isEdit ? 'Сохранить' : 'Создать'}
              </Button>
              <Button
                type="button"
                variant="secondary"
                onClick={() => navigate(-1)}
              >
                Отмена
              </Button>
            </div>
          </form>
        </Card>
      </div>
    </PageWrapper>
  );
};
