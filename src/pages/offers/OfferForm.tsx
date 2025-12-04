import React, { useState, useEffect } from 'react';
import { useNavigate, useParams, useSearchParams } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import { useStore } from '../../store';
import { PageWrapper } from '../../components/layout';
import { Button, Input, Card, Select } from '../../components/ui';
import { useToast } from '../../components/ui/Toast';
import { OfferFormData } from '../../types';
import { getFullName, getShortAddress, getPropertyTypeLabel } from '../../utils';

export const OfferForm: React.FC = () => {
  const navigate = useNavigate();
  const { id } = useParams();
  const [searchParams] = useSearchParams();
  const { showToast } = useToast();
  const { addOffer, updateOffer, getOffer, clients, realtors, properties } = useStore();

  const isEdit = Boolean(id);
  const existingOffer = id ? getOffer(id) : undefined;
  const preselectedClientId = searchParams.get('clientId');
  const preselectedPropertyId = searchParams.get('propertyId');

  const [formData, setFormData] = useState({
    clientId: preselectedClientId || '',
    realtorId: '',
    propertyId: preselectedPropertyId || '',
    price: '',
  });

  const [errors, setErrors] = useState<Record<string, string>>({});

  useEffect(() => {
    if (existingOffer) {
      setFormData({
        clientId: existingOffer.clientId,
        realtorId: existingOffer.realtorId,
        propertyId: existingOffer.propertyId,
        price: existingOffer.price.toString(),
      });
    }
  }, [existingOffer]);

  const handleChange = (field: string, value: string) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
    setErrors((prev) => ({ ...prev, [field]: '' }));
  };

  const validate = (): boolean => {
    const newErrors: Record<string, string> = {};

    if (!formData.clientId) {
      newErrors.clientId = 'Выберите клиента';
    }

    if (!formData.realtorId) {
      newErrors.realtorId = 'Выберите риэлтора';
    }

    if (!formData.propertyId) {
      newErrors.propertyId = 'Выберите объект недвижимости';
    }

    if (!formData.price) {
      newErrors.price = 'Укажите цену';
    } else {
      const price = parseInt(formData.price);
      if (isNaN(price) || price <= 0) {
        newErrors.price = 'Цена должна быть положительным числом';
      }
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    if (!validate()) return;

    const offerData: OfferFormData = {
      clientId: formData.clientId,
      realtorId: formData.realtorId,
      propertyId: formData.propertyId,
      price: parseInt(formData.price),
    };

    if (isEdit && id) {
      updateOffer(id, offerData);
      showToast('Предложение успешно обновлено', 'success');
    } else {
      const newOffer = addOffer(offerData);
      showToast('Предложение успешно создано', 'success');
      navigate(`/offers/${newOffer.id}`);
      return;
    }

    navigate('/offers');
  };

  const clientOptions = clients.map((c) => ({
    value: c.id,
    label: getFullName(c.lastName, c.firstName, c.middleName),
  }));

  const realtorOptions = realtors.map((r) => ({
    value: r.id,
    label: getFullName(r.lastName, r.firstName, r.middleName),
  }));

  const propertyOptions = properties.map((p) => ({
    value: p.id,
    label: `${getPropertyTypeLabel(p.type)} - ${getShortAddress(p.address)}`,
  }));

  return (
    <PageWrapper
      title={isEdit ? 'Редактирование предложения' : 'Новое предложение'}
      subtitle={isEdit ? 'Измените данные предложения' : 'Создайте новое предложение о продаже'}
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
            <Select
              label="Клиент-продавец"
              options={clientOptions}
              value={formData.clientId}
              onChange={(value) => handleChange('clientId', value)}
              placeholder="Выберите клиента"
              error={errors.clientId}
              searchable
              required
            />

            <Select
              label="Ответственный риэлтор"
              options={realtorOptions}
              value={formData.realtorId}
              onChange={(value) => handleChange('realtorId', value)}
              placeholder="Выберите риэлтора"
              error={errors.realtorId}
              searchable
              required
            />

            <Select
              label="Объект недвижимости"
              options={propertyOptions}
              value={formData.propertyId}
              onChange={(value) => handleChange('propertyId', value)}
              placeholder="Выберите объект"
              error={errors.propertyId}
              searchable
              required
            />

            <Input
              label="Цена"
              type="number"
              min="1"
              value={formData.price}
              onChange={(e) => handleChange('price', e.target.value)}
              placeholder="5000000"
              error={errors.price}
              helperText="Целое положительное число в рублях"
              required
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
