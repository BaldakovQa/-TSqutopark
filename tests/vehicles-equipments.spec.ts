import { test, expect } from '@playwright/test';
import { VehiclesPage, VehicleData } from '../pages/VehiclesPage';
import { EquipmentsPage, EquipmentData } from '../pages/EquipmentsPage';

test.describe.serial('ТС: создание, проверка, архивирование', () => {
  test.setTimeout(120000);
  const ts = Date.now();
  const rand3 = String(Math.floor(Math.random() * 1000)).padStart(3, '0');
  const vehicleData: VehicleData = {
    stateRegistrationMark: `А${rand3}АА77`,
    startMileage: '100',
    fuelType: 'АИ-95',
    brand: 'ABARTH',
    manufactureDate: '2024',
    chassisNumber: `CH${ts}`,
    identificationNumber: `VIN${ts}`,
    engineNumber: `ENG${ts}`,
    maxMass: '3500',
  };
  const searchKey = vehicleData.identificationNumber;

  test('Создание ТС', async ({ page }) => {
    const vehiclesPage = new VehiclesPage(page);
    await vehiclesPage.gotoAddForm();
    await vehiclesPage.fillCreateForm(vehicleData);
    await vehiclesPage.clickNext();
    await vehiclesPage.fillStep2Fields(vehicleData);
    await vehiclesPage.clickNext();
  });

  test('ТС отображается в активном списке', async ({ page }) => {
    const vehiclesPage = new VehiclesPage(page);
    const isInList = await vehiclesPage.isVehicleInListBy(searchKey);
    expect(isInList).toBeTruthy();
  });

  test('Архивирование ТС', async ({ page }) => {
    const vehiclesPage = new VehiclesPage(page);
    await vehiclesPage.selectVehicleCheckboxBy(searchKey);
    await vehiclesPage.archiveSelectedVehicle();
  });

  test('ТС в архиве', async ({ page }) => {
    const vehiclesPage = new VehiclesPage(page);
    const isInArchive = await vehiclesPage.isVehicleInArchiveBy(searchKey);
    expect(isInArchive).toBeTruthy();
  });
});

test.describe.serial('Оборудование: создание, проверка, архивирование', () => {
  test.setTimeout(120000);
  const ts = Date.now();
  const equipmentName = `AutoTest_Equip_${ts}`;
  const equipmentData: EquipmentData = {
    name: equipmentName,
    type: 'Стационарное',
    status: 'В гараже',
    inventoryNumber: `INV-AT-${ts}`,
    serialNumber: `SN-AT-${ts}`,
  };

  test('Создание оборудования', async ({ page }) => {
    const equipmentsPage = new EquipmentsPage(page);
    await equipmentsPage.gotoAddForm();
    await equipmentsPage.fillCreateForm(equipmentData);
    await equipmentsPage.clickSave();
  });

  test('Оборудование отображается в активном списке', async ({ page }) => {
    const equipmentsPage = new EquipmentsPage(page);
    const isInList = await equipmentsPage.isEquipmentInList(equipmentName);
    expect(isInList).toBeTruthy();
  });

  test('Архивирование оборудования', async ({ page }) => {
    const equipmentsPage = new EquipmentsPage(page);
    await equipmentsPage.selectEquipmentCheckbox(equipmentName);
    await equipmentsPage.archiveSelectedEquipment();
  });

  test('Оборудование в архиве', async ({ page }) => {
    const equipmentsPage = new EquipmentsPage(page);
    const isInArchive = await equipmentsPage.isEquipmentInArchive(equipmentName);
    expect(isInArchive).toBeTruthy();
  });
});
