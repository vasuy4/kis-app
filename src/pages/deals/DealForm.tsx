import React, { useState, useEffect, useMemo } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { ArrowLeft, Calculator } from 'lucide-react';
import { useStore } from '../../store';
import { PageWrapper } from '../../components/layout';
import { Button, Card, Select, CardHeader } from '../../components/ui';
import { useToast } from '../../components/ui/Toast';
import {
  getFullName,
  getShortAddress,
  formatPrice,
  getPropertyTypeLabel,
  calculateCommissions,
} from '../../utils';

export const DealForm: React.FC = () => {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const { showToast } = useToast();
  const {
    addDeal,
    offers,
    demands,
    getOffer,
    getDemand,
    getClient,
    getRealtor,
    getProperty,
  } = useStore();

  const preselectedOfferId = searchParams.get('offerId');
  const preselectedDemandId = searchParams.get('demandId');

  const [formData, setFormData] = useState({
    offerId: preselectedOfferId || '',
    demandId: preselectedDemandId || '',
  });

  const [errors, setErrors] = useState<Record<string, string>>({});

  // Фильтрация активных предложений и потребностей
  const activeOffers = useMemo(() => {
    return offers.filter((o) => o.status === 'active');
  }, [offers]);

  const activeDemands = useMemo(() => {
    return demands.filter((d) => d.status === 'active');
  }, [demands]);

  const selectedOffer = formData.offerId ? getOffer(formData.offerId) : undefined;
  const selectedDemand = formData.demandId ? getDemand(formData.demandId) : undefined;

  // Расчет комиссий
  const commissions = useMemo(() => {
    if (!selectedOffer || !selectedDemand) return null;

    const property = getProperty(selectedOffer.propertyId);
    const sellerRealtor = getRealtor(selectedOffer.realtorId);
    const buyerRealtor = getRealtor(selectedDemand.realtorId);

    if (!property || !sellerRealtor || !buyerRealtor) return null;

    return calculateCommissions(
      selectedOffer,
      selectedDemand,
      property,
      sellerRealtor,
      buyerRealtor
    );
  }, [selectedOffer, selectedDemand, getProperty, getRealtor]);

  const handleChange = (field: string, value: string) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
    setErrors((prev) => ({ ...prev, [field]: '' }));
  };

  const validate = (): boolean => {
    const newErrors: Record<string, string> = {};

    if (!formData.offerId) {
      newErrors.offerId = 'Выберите предложение';
    }

    if (!formData.demandId) {
      newErrors.demandId = 'Выберите потребность';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    if (!validate()) return;

    const newDeal = addDeal({
      offerId: formData.offerId,
      demandId: formData.demandId,
    });

    showToast('Сделка успешно создана', 'success');
    navigate(`/deals/${newDeal.id}`);
  };

  const offerOptions = activeOffers.map((o) => {
    const property = getProperty(o.propertyId);
    const client = getClient(o.clientId);
    const address = property ? getShortAddress(property.address) : 'Неизвестный объект';
    const clientName = client
      ? getFullName(client.lastName, client.firstName, client.middleName)
      : 'Неизвестный клиент';
    const propertyType = property ? getPropertyTypeLabel(property.type) : '';

    return {
      value: o.id,
      label: `${address} (${propertyType}) - ${clientName} - ${formatPrice(o.price)}`,
    };
  });

  const demandOptions = activeDemands.map((d) => {
    const client = getClient(d.clientId);
    const clientName = client
      ? getFullName(client.lastName, client.firstName, client.middleName)
      : 'Неизвестный клиент';
    const priceRange = d.priceRange.min || d.priceRange.max
      ? `${d.priceRange.min ? formatPrice(d.priceRange.min) : '0'} - ${d.priceRange.max ? formatPrice(d.priceRange.max) : '...'}`
      : 'Без ограничений';

    return {
      value: d.id,
      label: `${getPropertyTypeLabel(d.propertyType)} - ${clientName} - ${priceRange}`,
    };
  });

  return (
    <PageWrapper
      title="Новая сделка"
      subtitle="Выберите предложение и потребность для создания сделки"
    >
      <div className="max-w-3xl">
        <Button
          variant="ghost"
          className="mb-4"
          onClick={() => navigate(-1)}
        >
          <ArrowLeft className="w-4 h-4 mr-2" />
          Назад
        </Button>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <Card>
            <form onSubmit={handleSubmit} className="space-y-6">
              <Select
                label="Предложение (продавец)"
                options={offerOptions}
                value={formData.offerId}
                onChange={(value) => handleChange('offerId', value)}
                placeholder="Выберите предложение"
                error={errors.offerId}
                searchable
                required
              />

              <Select
                label="Потребность (покупатель)"
                options={demandOptions}
                value={formData.demandId}
                onChange={(value) => handleChange('demandId', value)}
                placeholder="Выберите потребность"
                error={errors.demandId}
                searchable
                required
              />

              {/* Детали выбранного предложения */}
              {selectedOffer && (
                <div className="p-4 bg-blue-50 rounded-lg">
                  <p className="text-sm font-medium text-blue-800 mb-2">Предложение:</p>
                  <div className="text-sm text-blue-700 space-y-1">
                    <p>Цена: <strong>{formatPrice(selectedOffer.price)}</strong></p>
                    {(() => {
                      const property = getProperty(selectedOffer.propertyId);
                      const client = getClient(selectedOffer.clientId);
                      const realtor = getRealtor(selectedOffer.realtorId);
                      return (
                        <>
                          {property && <p>Объект: {getShortAddress(property.address)}</p>}
                          {client && <p>Продавец: {getFullName(client.lastName, client.firstName, client.middleName)}</p>}
                          {realtor && <p>Риэлтор: {getFullName(realtor.lastName, realtor.firstName, realtor.middleName)}</p>}
                        </>
                      );
                    })()}
                  </div>
                </div>
              )}

              {/* Детали выбранной потребности */}
              {selectedDemand && (
                <div className="p-4 bg-green-50 rounded-lg">
                  <p className="text-sm font-medium text-green-800 mb-2">Потребность:</p>
                  <div className="text-sm text-green-700 space-y-1">
                    <p>Тип: {getPropertyTypeLabel(selectedDemand.propertyType)}</p>
                    {(() => {
                      const client = getClient(selectedDemand.clientId);
                      const realtor = getRealtor(selectedDemand.realtorId);
                      return (
                        <>
                          {client && <p>Покупатель: {getFullName(client.lastName, client.firstName, client.middleName)}</p>}
                          {realtor && <p>Риэлтор: {getFullName(realtor.lastName, realtor.firstName, realtor.middleName)}</p>}
                        </>
                      );
                    })()}
                  </div>
                </div>
              )}

              <div className="flex gap-3 pt-4">
                <Button type="submit" disabled={!commissions}>
                  Создать сделку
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

          {/* Расчет комиссий */}
          {commissions && (
            <Card className="h-fit">
              <CardHeader
                title="Финансовый расчет"
                action={<Calculator className="w-5 h-5 text-gray-400" />}
              />

              <div className="space-y-4">
                <div className="p-4 bg-gray-50 rounded-lg">
                  <p className="text-sm text-gray-500 mb-1">Комиссия с продавца</p>
                  <p className="text-xl font-bold text-gray-900">
                    {formatPrice(commissions.sellerServiceCost)}
                  </p>
                </div>

                <div className="p-4 bg-gray-50 rounded-lg">
                  <p className="text-sm text-gray-500 mb-1">Комиссия с покупателя</p>
                  <p className="text-xl font-bold text-gray-900">
                    {formatPrice(commissions.buyerServiceCost)}
                  </p>
                </div>

                <hr className="border-gray-200" />

                <div className="flex justify-between items-center">
                  <span className="text-sm text-gray-500">Риэлтору продавца</span>
                  <span className="font-medium text-green-600">
                    {formatPrice(commissions.sellerRealtorCommission)}
                  </span>
                </div>

                <div className="flex justify-between items-center">
                  <span className="text-sm text-gray-500">Риэлтору покупателя</span>
                  <span className="font-medium text-green-600">
                    {formatPrice(commissions.buyerRealtorCommission)}
                  </span>
                </div>

                <hr className="border-gray-200" />

                <div className="p-4 bg-blue-50 rounded-lg">
                  <p className="text-sm text-blue-600 mb-1">Доход компании</p>
                  <p className="text-2xl font-bold text-blue-700">
                    {formatPrice(commissions.companyIncome)}
                  </p>
                </div>
              </div>
            </Card>
          )}
        </div>
      </div>
    </PageWrapper>
  );
};
