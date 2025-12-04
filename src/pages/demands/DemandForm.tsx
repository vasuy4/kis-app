import React, { useState, useEffect } from 'react';
import { useNavigate, useParams, useSearchParams } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import { useStore } from '../../store';
import { PageWrapper } from '../../components/layout';
import { Button, Input, Card, Select } from '../../components/ui';
import { useToast } from '../../components/ui/Toast';
import { PropertyType, DemandFormData } from '../../types';
import { getFullName, isValidRange } from '../../utils';

export const DemandForm: React.FC = () => {
  const navigate = useNavigate();
  const { id } = useParams();
  const [searchParams] = useSearchParams();
  const { showToast } = useToast();
  const { addDemand, updateDemand, getDemand, clients, realtors } = useStore();

  const isEdit = Boolean(id);
  const existingDemand = id ? getDemand(id) : undefined;
  const preselectedClientId = searchParams.get('clientId');

  const [formData, setFormData] = useState({
    clientId: preselectedClientId || '',
    realtorId: '',
    propertyType: 'apartment' as PropertyType,
    // Адрес
    city: '',
    street: '',
    houseNumber: '',
    apartmentNumber: '',
    // Цена
    minPrice: '',
    maxPrice: '',
    // Дополнительные поля
    minArea: '',
    maxArea: '',
    minRooms: '',
    maxRooms: '',
    minFloor: '',
    maxFloor: '',
    minFloors: '',
    maxFloors: '',
  });

  const [errors, setErrors] = useState<Record<string, string>>({});

  useEffect(() => {
    if (existingDemand) {
      setFormData({
        clientId: existingDemand.clientId,
        realtorId: existingDemand.realtorId,
        propertyType: existingDemand.propertyType,
        city: existingDemand.address.city || '',
        street: existingDemand.address.street || '',
        houseNumber: existingDemand.address.houseNumber || '',
        apartmentNumber: existingDemand.address.apartmentNumber || '',
        minPrice: existingDemand.priceRange.min?.toString() || '',
        maxPrice: existingDemand.priceRange.max?.toString() || '',
        minArea: ('areaRange' in existingDemand && existingDemand.areaRange?.min?.toString()) || '',
        maxArea: ('areaRange' in existingDemand && existingDemand.areaRange?.max?.toString()) || '',
        minRooms: ('roomsRange' in existingDemand && existingDemand.roomsRange?.min?.toString()) || '',
        maxRooms: ('roomsRange' in existingDemand && existingDemand.roomsRange?.max?.toString()) || '',
        minFloor: (existingDemand.propertyType === 'apartment' && 'floorRange' in existingDemand && existingDemand.floorRange?.min?.toString()) || '',
        maxFloor: (existingDemand.propertyType === 'apartment' && 'floorRange' in existingDemand && existingDemand.floorRange?.max?.toString()) || '',
        minFloors: (existingDemand.propertyType === 'house' && 'floorsRange' in existingDemand && existingDemand.floorsRange?.min?.toString()) || '',
        maxFloors: (existingDemand.propertyType === 'house' && 'floorsRange' in existingDemand && existingDemand.floorsRange?.max?.toString()) || '',
      });
    }
  }, [existingDemand]);

  const handleChange = (field: string, value: string) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
    setErrors((prev) => ({ ...prev, [field]: '' }));
  };

  const validateRange = (min: string, max: string, fieldName: string): string | null => {
    const minVal = min ? parseFloat(min) : undefined;
    const maxVal = max ? parseFloat(max) : undefined;

    if (minVal !== undefined && maxVal !== undefined && minVal > maxVal) {
      return `Минимум ${fieldName} не может быть больше максимума`;
    }
    return null;
  };

  const validate = (): boolean => {
    const newErrors: Record<string, string> = {};

    if (!formData.clientId) {
      newErrors.clientId = 'Выберите клиента';
    }

    if (!formData.realtorId) {
      newErrors.realtorId = 'Выберите риэлтора';
    }

    // Валидация диапазонов
    const priceError = validateRange(formData.minPrice, formData.maxPrice, 'цена');
    if (priceError) newErrors.minPrice = priceError;

    const areaError = validateRange(formData.minArea, formData.maxArea, 'площадь');
    if (areaError) newErrors.minArea = areaError;

    const roomsError = validateRange(formData.minRooms, formData.maxRooms, 'комнаты');
    if (roomsError) newErrors.minRooms = roomsError;

    if (formData.propertyType === 'apartment') {
      const floorError = validateRange(formData.minFloor, formData.maxFloor, 'этаж');
      if (floorError) newErrors.minFloor = floorError;
    }

    if (formData.propertyType === 'house') {
      const floorsError = validateRange(formData.minFloors, formData.maxFloors, 'этажность');
      if (floorsError) newErrors.minFloors = floorsError;
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    if (!validate()) return;

    const baseData = {
      clientId: formData.clientId,
      realtorId: formData.realtorId,
      propertyType: formData.propertyType,
      address: {
        city: formData.city || undefined,
        street: formData.street || undefined,
        houseNumber: formData.houseNumber || undefined,
        apartmentNumber: formData.apartmentNumber || undefined,
      },
      priceRange: {
        min: formData.minPrice ? parseInt(formData.minPrice) : undefined,
        max: formData.maxPrice ? parseInt(formData.maxPrice) : undefined,
      },
    };

    let demandData: DemandFormData;

    if (formData.propertyType === 'apartment') {
      demandData = {
        ...baseData,
        propertyType: 'apartment',
        areaRange: {
          min: formData.minArea ? parseFloat(formData.minArea) : undefined,
          max: formData.maxArea ? parseFloat(formData.maxArea) : undefined,
        },
        roomsRange: {
          min: formData.minRooms ? parseInt(formData.minRooms) : undefined,
          max: formData.maxRooms ? parseInt(formData.maxRooms) : undefined,
        },
        floorRange: {
          min: formData.minFloor ? parseInt(formData.minFloor) : undefined,
          max: formData.maxFloor ? parseInt(formData.maxFloor) : undefined,
        },
      };
    } else if (formData.propertyType === 'house') {
      demandData = {
        ...baseData,
        propertyType: 'house',
        areaRange: {
          min: formData.minArea ? parseFloat(formData.minArea) : undefined,
          max: formData.maxArea ? parseFloat(formData.maxArea) : undefined,
        },
        roomsRange: {
          min: formData.minRooms ? parseInt(formData.minRooms) : undefined,
          max: formData.maxRooms ? parseInt(formData.maxRooms) : undefined,
        },
        floorsRange: {
          min: formData.minFloors ? parseInt(formData.minFloors) : undefined,
          max: formData.maxFloors ? parseInt(formData.maxFloors) : undefined,
        },
      };
    } else {
      demandData = {
        ...baseData,
        propertyType: 'land',
        areaRange: {
          min: formData.minArea ? parseFloat(formData.minArea) : undefined,
          max: formData.maxArea ? parseFloat(formData.maxArea) : undefined,
        },
      };
    }

    if (isEdit && id) {
      updateDemand(id, demandData);
      showToast('Потребность успешно обновлена', 'success');
    } else {
      const newDemand = addDemand(demandData);
      showToast('Потребность успешно создана', 'success');
      navigate(`/demands/${newDemand.id}`);
      return;
    }

    navigate('/demands');
  };

  const clientOptions = clients.map((c) => ({
    value: c.id,
    label: getFullName(c.lastName, c.firstName, c.middleName),
  }));

  const realtorOptions = realtors.map((r) => ({
    value: r.id,
    label: getFullName(r.lastName, r.firstName, r.middleName),
  }));

  const typeOptions = [
    { value: 'apartment', label: 'Квартира' },
    { value: 'house', label: 'Дом' },
    { value: 'land', label: 'Земельный участок' },
  ];

  return (
    <PageWrapper
      title={isEdit ? 'Редактирование потребности' : 'Новая потребность'}
      subtitle={isEdit ? 'Измените параметры потребности' : 'Укажите параметры желаемого объекта'}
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
              label="Клиент-покупатель"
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
              label="Тип объекта"
              options={typeOptions}
              value={formData.propertyType}
              onChange={(value) => handleChange('propertyType', value)}
              required
            />

            {/* Желаемый адрес */}
            <div>
              <h3 className="text-sm font-medium text-gray-700 mb-3">Желаемый адрес (опционально)</h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <Input
                  label="Город"
                  value={formData.city}
                  onChange={(e) => handleChange('city', e.target.value)}
                  placeholder="Москва"
                />
                <Input
                  label="Улица"
                  value={formData.street}
                  onChange={(e) => handleChange('street', e.target.value)}
                  placeholder="Тверская"
                />
                <Input
                  label="Номер дома"
                  value={formData.houseNumber}
                  onChange={(e) => handleChange('houseNumber', e.target.value)}
                  placeholder="1"
                />
                <Input
                  label="Номер квартиры"
                  value={formData.apartmentNumber}
                  onChange={(e) => handleChange('apartmentNumber', e.target.value)}
                  placeholder="10"
                />
              </div>
            </div>

            {/* Диапазон цены */}
            <div>
              <h3 className="text-sm font-medium text-gray-700 mb-3">Бюджет</h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <Input
                  label="Минимальная цена"
                  type="number"
                  min="0"
                  value={formData.minPrice}
                  onChange={(e) => handleChange('minPrice', e.target.value)}
                  placeholder="1000000"
                  error={errors.minPrice}
                />
                <Input
                  label="Максимальная цена"
                  type="number"
                  min="0"
                  value={formData.maxPrice}
                  onChange={(e) => handleChange('maxPrice', e.target.value)}
                  placeholder="5000000"
                />
              </div>
            </div>

            {/* Дополнительные требования */}
            <div>
              <h3 className="text-sm font-medium text-gray-700 mb-3">Дополнительные требования</h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <Input
                  label="Мин. площадь (м²)"
                  type="number"
                  min="0"
                  step="0.1"
                  value={formData.minArea}
                  onChange={(e) => handleChange('minArea', e.target.value)}
                  placeholder="30"
                  error={errors.minArea}
                />
                <Input
                  label="Макс. площадь (м²)"
                  type="number"
                  min="0"
                  step="0.1"
                  value={formData.maxArea}
                  onChange={(e) => handleChange('maxArea', e.target.value)}
                  placeholder="100"
                />

                {(formData.propertyType === 'apartment' || formData.propertyType === 'house') && (
                  <>
                    <Input
                      label="Мин. комнат"
                      type="number"
                      min="1"
                      value={formData.minRooms}
                      onChange={(e) => handleChange('minRooms', e.target.value)}
                      placeholder="1"
                      error={errors.minRooms}
                    />
                    <Input
                      label="Макс. комнат"
                      type="number"
                      min="1"
                      value={formData.maxRooms}
                      onChange={(e) => handleChange('maxRooms', e.target.value)}
                      placeholder="4"
                    />
                  </>
                )}

                {formData.propertyType === 'apartment' && (
                  <>
                    <Input
                      label="Мин. этаж"
                      type="number"
                      min="1"
                      value={formData.minFloor}
                      onChange={(e) => handleChange('minFloor', e.target.value)}
                      placeholder="2"
                      error={errors.minFloor}
                    />
                    <Input
                      label="Макс. этаж"
                      type="number"
                      min="1"
                      value={formData.maxFloor}
                      onChange={(e) => handleChange('maxFloor', e.target.value)}
                      placeholder="10"
                    />
                  </>
                )}

                {formData.propertyType === 'house' && (
                  <>
                    <Input
                      label="Мин. этажность"
                      type="number"
                      min="1"
                      value={formData.minFloors}
                      onChange={(e) => handleChange('minFloors', e.target.value)}
                      placeholder="1"
                      error={errors.minFloors}
                    />
                    <Input
                      label="Макс. этажность"
                      type="number"
                      min="1"
                      value={formData.maxFloors}
                      onChange={(e) => handleChange('maxFloors', e.target.value)}
                      placeholder="3"
                    />
                  </>
                )}
              </div>
            </div>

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
