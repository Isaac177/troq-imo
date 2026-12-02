import { Route, Routes } from 'react-router-dom';
import OptionsView from '@/views/options/OptionsView';
import OptionSetsView from './OptionSetsView';

export default function OptionSetRoutes() {
  return <Routes><Route index element={<OptionSetsView />} /><Route path=":setKey" element={<OptionsView />} /></Routes>;
}
