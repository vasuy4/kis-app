import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import { ToastProvider } from './components/ui/Toast';
import { Layout } from './components/layout';
import {
  Dashboard,
  ClientsList,
  ClientForm,
  ClientDetails,
  RealtorsList,
  RealtorForm,
  RealtorDetails,
  PropertiesList,
  PropertyForm,
  PropertyDetails,
  OffersList,
  OfferForm,
  OfferDetails,
  DemandsList,
  DemandForm,
  DemandDetails,
  DealsList,
  DealForm,
  DealDetails,
  SearchPage,
  EventsPage,
} from './pages';

function App() {
  return (
    <ToastProvider>
      <Router>
        <Routes>
          <Route path="/" element={<Layout />}>
            {/* Главная */}
            <Route index element={<Dashboard />} />

            {/* Клиенты */}
            <Route path="clients" element={<ClientsList />} />
            <Route path="clients/new" element={<ClientForm />} />
            <Route path="clients/:id" element={<ClientDetails />} />
            <Route path="clients/:id/edit" element={<ClientForm />} />

            {/* Риэлторы */}
            <Route path="realtors" element={<RealtorsList />} />
            <Route path="realtors/new" element={<RealtorForm />} />
            <Route path="realtors/:id" element={<RealtorDetails />} />
            <Route path="realtors/:id/edit" element={<RealtorForm />} />

            {/* Объекты недвижимости */}
            <Route path="properties" element={<PropertiesList />} />
            <Route path="properties/new" element={<PropertyForm />} />
            <Route path="properties/:id" element={<PropertyDetails />} />
            <Route path="properties/:id/edit" element={<PropertyForm />} />

            {/* Предложения */}
            <Route path="offers" element={<OffersList />} />
            <Route path="offers/new" element={<OfferForm />} />
            <Route path="offers/:id" element={<OfferDetails />} />
            <Route path="offers/:id/edit" element={<OfferForm />} />

            {/* Потребности */}
            <Route path="demands" element={<DemandsList />} />
            <Route path="demands/new" element={<DemandForm />} />
            <Route path="demands/:id" element={<DemandDetails />} />
            <Route path="demands/:id/edit" element={<DemandForm />} />

            {/* Сделки */}
            <Route path="deals" element={<DealsList />} />
            <Route path="deals/new" element={<DealForm />} />
            <Route path="deals/:id" element={<DealDetails />} />

            {/* Поиск */}
            <Route path="search" element={<SearchPage />} />

            {/* События */}
            <Route path="events" element={<EventsPage />} />
          </Route>
        </Routes>
      </Router>
    </ToastProvider>
  );
}

export default App;
