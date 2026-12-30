import { describe, expect, it } from 'vitest';
import {
  buildCityId,
  convertTemp,
  formatDayLabel,
  formatHourlyLabel,
  formatIsoClockTime,
  formatTemp,
  formatTempValue,
  formatWindSpeed,
  getCompassDirection,
  getUvCategory,
  isSameCity,
} from '../formatters';
import { describeWeatherCode } from '../weatherCodes';

describe('temperature conversion and formatting', () => {
  it('converts freezing, room, body, and boiling temperatures accurately', () => {
    expect(convertTemp(0, 'C')).toBe(0);
    expect(convertTemp(0, 'F')).toBe(32);
    expect(convertTemp(25, 'F')).toBe(77);
    expect(convertTemp(100, 'F')).toBe(212);
    expect(convertTemp(37, 'F')).toBeCloseTo(98.6, 5);
  });

  it('handles negative temperatures and -40 crossover correctly', () => {
    expect(convertTemp(-40, 'F')).toBe(-40);
    expect(convertTemp(-10, 'F')).toBe(14);
    expect(formatTemp(-40, 'F')).toBe('-40°F');
    expect(formatTemp(-10, 'C')).toBe('-10°C');
  });

  it('rounds temperatures cleanly and avoids negative zero', () => {
    expect(formatTempValue(21.6, 'C')).toBe(22);
    expect(formatTempValue(37, 'F')).toBe(99);
    expect(Object.is(formatTempValue(-0.2, 'C'), -0)).toBe(false);
    expect(formatTemp(25.4, 'C')).toBe('25°C');
    expect(formatTemp(25, 'F')).toBe('77°F');
  });
});

describe('weather formatters', () => {
  it('formats wind speed and compass bearings', () => {
    expect(formatWindSpeed(16, 'C')).toBe('16 km/h');
    expect(formatWindSpeed(16.0934, 'F')).toBe('10 mph');
    expect(getCompassDirection(0)).toBe('N');
    expect(getCompassDirection(90)).toBe('E');
    expect(getCompassDirection(225)).toBe('SW');
    expect(getCompassDirection(355)).toBe('N');
  });

  it('categorizes UV index severity', () => {
    expect(getUvCategory(1.5).label).toBe('Low');
    expect(getUvCategory(4).label).toBe('Moderate');
    expect(getUvCategory(7).label).toBe('High');
    expect(getUvCategory(9).label).toBe('Very High');
    expect(getUvCategory(12).label).toBe('Extreme');
  });

  it('formats clock times, hourly labels, and day labels', () => {
    expect(formatIsoClockTime('2026-12-30T06:45')).toBe('6:45 AM');
    expect(formatIsoClockTime('2026-12-30T17:15')).toBe('5:15 PM');
    expect(formatHourlyLabel('2026-12-30T14:00', true)).toBe('Now');
    expect(formatHourlyLabel('2026-12-30T00:00', false)).toBe('12 AM');
    expect(formatDayLabel('2026-12-30', 0)).toEqual({
      weekday: 'Today',
      shortDate: 'Dec 30',
    });
    expect(formatDayLabel('2026-12-31', 1)).toEqual({
      weekday: 'Thu',
      shortDate: 'Dec 31',
    });
  });

  it('detects matching cities by id or close coordinates', () => {
    const a = {
      id: buildCityId(28.65, 77.23),
      name: 'New Delhi',
      country: 'India',
      latitude: 28.65,
      longitude: 77.23,
    };
    const b = {
      id: 'geo-point',
      name: 'Delhi',
      country: 'India',
      latitude: 28.67,
      longitude: 77.21,
    };
    const c = {
      id: '51.51,-0.13',
      name: 'London',
      country: 'United Kingdom',
      latitude: 51.51,
      longitude: -0.13,
    };

    expect(isSameCity(a, b)).toBe(true);
    expect(isSameCity(a, c)).toBe(false);
  });

  it('describes WMO weather codes for day and night', () => {
    expect(describeWeatherCode(0, true)).toMatchObject({
      label: 'Clear sky',
      iconKind: 'clear-day',
    });
    expect(describeWeatherCode(0, false)).toMatchObject({
      label: 'Clear sky',
      iconKind: 'clear-night',
    });
    expect(describeWeatherCode(95, true)).toMatchObject({
      label: 'Thunderstorm',
      iconKind: 'storm',
    });
  });
});
