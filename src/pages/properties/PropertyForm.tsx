import React, { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import { useStore } from '../../store';
import { PageWrapper } from '../../components/layout';
import { Button, Input, Card, Select } from '../../components/ui';
import { useToast } from '../../components/ui/Toast';
import { PropertyType, Property, PropertyFormData } from '../../types';
import { isValidLatitude, isValidLongitude } from '../../utils';

export const PropertyForm: React.FC = () => {
  const navigate = useNavigate();
  const { id } = useParams();
  const { showToast } = useToast();
  const { addProperty, updateProperty, getProperty } = useStore();

  const isEdit = Boolean(id);
  const existingProperty = id ? getProperty(id) : undefined;

  const [formData, setFormData] = useState({
    type: 'apartment' as PropertyType,
    city: '',
    street: '',
    houseNumber: '',
    apartmentNumber: '',
    latitude: '',
    longitude: '',
    // Квартира
    floor: '',
    rooms: '',
    area: '',
    // Дом
    floors: '',
  });

  const [errors, setErrors] = useState<Record<string, string>>({});

  useEffect(() => {
    if (existingProperty) {
      setFormData({
        type: existingProperty.type,
        city: existingProperty.address.city || '',
        street: existingProperty.address.street || '',
        houseNumber: existingProperty.address.houseNumber || '',
        apartmentNumber: existingProperty.address.apartmentNumber || '',
        latitude: existingProperty.coordinates.latitude?.toString() || '',
        longitude: existingProperty.coordinates.longitude?.toString() || '',
        floor: existingProperty.type === 'apartment' ? (existingProperty.floor?.toString() || '') : '',
        rooms: ('rooms' in existingProperty && existingProperty.rooms?.toString()) || '',
        area: ('area' in existingProperty && existingProperty.area?.toString()) || '',
        floors: existingProperty.type === 'house' ? (existingProperty.floors?.toString() || '') : '',
      });
    }
  }, [existingProperty]);

  const handleChange = (field: string, value: string) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
    setErrors((prev) => ({ ...prev, [field]: '' }));
  };

  const validate = (): boolean => {
    const newErrors: Record<string, string> = {};

    if (formData.latitude) {
      const lat = parseFloat(formData.latitude);
      if (isNaN(lat) || !isValidLatitude(lat)) {
        newErrors.latitude = 'Широта должна быть от -90 до +90';
      }
    }

    if (formData.longitude) {
      const lon = parseFloat(formData.longitude);
      if (isNaN(lon) || !isValidLongitude(lon)) {
        newErrors.longitude = 'Долгота должна быть от -180 до +180';
      }
    }

    if (formData.floor) {
      const floor = parseInt(formData.floor);
      if (isNaN(floor) || floor < 1) {
        newErrors.floor = 'Этаж должен быть положительным числом';
      }
    }

    if (formData.rooms) {
      const rooms = parseInt(formData.rooms);
      if (isNaN(rooms) || rooms < 1) {
        newErrors.rooms = 'Количество комнат должно быть положительным числом';
      }
    }

    if (formData.area) {
      const area = parseFloat(formData.area);
      if (isNaN(area) || area <= 0) {
        newErrors.area = 'Площадь должна быть положительным числом';
      }
    }

    if (formData.floors) {
      const floors = parseInt(formData.floors);
      if (isNaN(floors) || floors < 1) {
        newErrors.floors = 'Этажность должна быть положительным числом';
      }
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    if (!validate()) return;

    const baseData = {
      type: formData.type,
      address: {
        city: formData.city || undefined,
        street: formData.street || undefined,
        houseNumber: formData.houseNumber || undefined,
        apartmentNumber: formData.apartmentNumber || undefined,
      },
      coordinates: {
        latitude: formData.latitude ? parseFloat(formData.latitude) : undefined,
        longitude: formData.longitude ? parseFloat(formData.longitude) : undefined,
      },
    };

    let propertyData: PropertyFormData;

    if (formData.type === 'apartment') {
      propertyData = {
        ...baseData,
        type: 'apartment',
        floor: formData.floor ? parseInt(formData.floor) : undefined,
        rooms: formData.rooms ? parseInt(formData.rooms) : undefined,
        area: formData.area ? parseFloat(formData.area) : undefined,
      };
    } else if (formData.type === 'house') {
      propertyData = {
        ...baseData,
        type: 'house',
        floors: formData.floors ? parseInt(formData.floors) : undefined,
        rooms: formData.rooms ? parseInt(formData.rooms) : undefined,
        area: formData.area ? parseFloat(formData.area) : undefined,
      };
    } else {
      propertyData = {
        ...baseData,
        type: 'land',
        area: formData.area ? parseFloat(formData.area) : undefined,
      };
    }

    if (isEdit && id) {
      updateProperty(id, propertyData);
      showToast('Объект успешно обновлен', 'success');
    } else {
      const newProperty = addProperty(propertyData);
      showToast('Объект успешно создан', 'success');
      navigate(`/properties/${newProperty.id}`);
      return;
    }

    navigate('/properties');
  };

  const typeOptions = [
    { value: 'apartment', label: 'Квартира' },
    { value: 'house', label: 'Дом' },
    { value: 'land', label: 'Земельный участок' },
  ];

  return (
    <PageWrapper
      title={isEdit ? 'Редактирование объекта' : 'Новый объект'}
      subtitle={isEdit ? 'Измените данные объекта' : 'Заполните данные нового объекта'}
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
              label="Тип объекта"
              options={typeOptions}
              value={formData.type}
              onChange={(value) => handleChange('type', value)}
              required
            />

            {/* Адрес */}
            <div>
              <h3 className="text-sm font-medium text-gray-700 mb-3">Адрес</h3>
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

            {/* Координаты */}
            <div>
              <h3 className="text-sm font-medium text-gray-700 mb-3">Координаты</h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <Input
                  label="Широта"
                  type="number"
                  step="any"
                  value={formData.latitude}
                  onChange={(e) => handleChange('latitude', e.target.value)}
                  placeholder="55.7558"
                  error={errors.latitude}
                  helperText="От -90 до +90"
                />
                <Input
                  label="Долгота"
                  type="number"
                  step="any"
                  value={formData.longitude}
                  onChange={(e) => handleChange('longitude', e.target.value)}
                  placeholder="37.6173"
                  error={errors.longitude}
                  helperText="От -180 до +180"
                />
              </div>
            </div>

            {/* Дополнительные поля */}
            <div>
              <h3 className="text-sm font-medium text-gray-700 mb-3">Характеристики</h3>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                {formData.type === 'apartment' && (
                  <Input
                    label="Этаж"
                    type="number"
                    min="1"
                    value={formData.floor}
                    onChange={(e) => handleChange('floor', e.target.value)}
                    placeholder="5"
                    error={errors.floor}
                  />
                )}

                {formData.type === 'house' && (
                  <Input
                    label="Этажность"
                    type="number"
                    min="1"
                    value={formData.floors}
                    onChange={(e) => handleChange('floors', e.target.value)}
                    placeholder="2"
                    error={errors.floors}
                  />
                )}

                {(formData.type === 'apartment' || formData.type === 'house') && (
                  <Input
                    label="Комнаты"
                    type="number"
                    min="1"
                    value={formData.rooms}
                    onChange={(e) => handleChange('rooms', e.target.value)}
                    placeholder="3"
                    error={errors.rooms}
                  />
                )}

                <Input
                  label="Площадь (м²)"
                  type="number"
                  min="0"
                  step="0.1"
                  value={formData.area}
                  onChange={(e) => handleChange('area', e.target.value)}
                  placeholder="65"
                  error={errors.area}
                />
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
