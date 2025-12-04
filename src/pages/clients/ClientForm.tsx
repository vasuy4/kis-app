import React, { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import { useStore } from '../../store';
import { PageWrapper } from '../../components/layout';
import { Button, Input, Card } from '../../components/ui';
import { useToast } from '../../components/ui/Toast';
import { ClientFormData } from '../../types';
import { validateClient, isValidEmail, isValidPhone } from '../../utils';

export const ClientForm: React.FC = () => {
  const navigate = useNavigate();
  const { id } = useParams();
  const { showToast } = useToast();
  const { addClient, updateClient, getClient } = useStore();

  const isEdit = Boolean(id);
  const existingClient = id ? getClient(id) : undefined;

  const [formData, setFormData] = useState<ClientFormData>({
    lastName: '',
    firstName: '',
    middleName: '',
    phone: '',
    email: '',
  });

  const [errors, setErrors] = useState<Record<string, string>>({});

  useEffect(() => {
    if (existingClient) {
      setFormData({
        lastName: existingClient.lastName || '',
        firstName: existingClient.firstName || '',
        middleName: existingClient.middleName || '',
        phone: existingClient.phone || '',
        email: existingClient.email || '',
      });
    }
  }, [existingClient]);

  const handleChange = (field: keyof ClientFormData, value: string) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
    setErrors((prev) => ({ ...prev, [field]: '' }));
  };

  const validate = (): boolean => {
    const newErrors: Record<string, string> = {};

    // Хотя бы телефон или email
    if (!formData.phone && !formData.email) {
      newErrors.phone = 'Укажите телефон или email';
      newErrors.email = 'Укажите телефон или email';
    }

    if (formData.phone && !isValidPhone(formData.phone)) {
      newErrors.phone = 'Некорректный формат телефона';
    }

    if (formData.email && !isValidEmail(formData.email)) {
      newErrors.email = 'Некорректный формат email';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    if (!validate()) return;

    const clientData: ClientFormData = {
      lastName: formData.lastName || undefined,
      firstName: formData.firstName || undefined,
      middleName: formData.middleName || undefined,
      phone: formData.phone || undefined,
      email: formData.email || undefined,
    };

    if (isEdit && id) {
      updateClient(id, clientData);
      showToast('Клиент успешно обновлен', 'success');
    } else {
      const newClient = addClient(clientData);
      showToast('Клиент успешно создан', 'success');
      navigate(`/clients/${newClient.id}`);
      return;
    }

    navigate('/clients');
  };

  return (
    <PageWrapper
      title={isEdit ? 'Редактирование клиента' : 'Новый клиент'}
      subtitle={isEdit ? 'Измените данные клиента' : 'Заполните данные нового клиента'}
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
                placeholder="Иванов"
              />
              <Input
                label="Имя"
                value={formData.firstName}
                onChange={(e) => handleChange('firstName', e.target.value)}
                placeholder="Иван"
              />
              <Input
                label="Отчество"
                value={formData.middleName}
                onChange={(e) => handleChange('middleName', e.target.value)}
                placeholder="Иванович"
              />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <Input
                label="Телефон"
                type="tel"
                value={formData.phone}
                onChange={(e) => handleChange('phone', e.target.value)}
                placeholder="+7 (999) 123-45-67"
                error={errors.phone}
                helperText="Телефон или email обязательны"
              />
              <Input
                label="Email"
                type="email"
                value={formData.email}
                onChange={(e) => handleChange('email', e.target.value)}
                placeholder="example@mail.ru"
                error={errors.email}
              />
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
