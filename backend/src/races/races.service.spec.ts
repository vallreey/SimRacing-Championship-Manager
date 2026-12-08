import { ConflictException, NotFoundException } from '@nestjs/common';
import type { Race as PrismaRace } from '@prisma/client';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { PrismaService } from '../prisma/prisma.service.js';
import { CreateRaceDto } from './dto/create-race.dto.js';
import { RacesService } from './races.service.js';

const raceId = 'd9428888-122b-4b6a-9c31-5ad4a7a5a66f';

const persistedRace: PrismaRace = {
  id: raceId,
  name: 'Round 4 - Sentul Night',
  trackId: 'trk-4',
  date: new Date('2026-12-05T00:00:00.000Z'),
  time: '19:30',
  plannedDuration: 75,
  status: 'Scheduled',
  startTime: null,
  endTime: null,
  actualDuration: null,
};

const updatedRace: PrismaRace = {
  id: persistedRace.id,
  name: persistedRace.name,
  trackId: persistedRace.trackId,
  date: persistedRace.date,
  time: persistedRace.time,
  plannedDuration: 90,
  status: persistedRace.status,
  startTime: persistedRace.startTime,
  endTime: persistedRace.endTime,
  actualDuration: persistedRace.actualDuration,
};

const createPrismaMock = () => ({
  race: {
    create: vi.fn(),
    findMany: vi.fn(),
    findUnique: vi.fn(),
    findFirst: vi.fn(),
    update: vi.fn(),
    delete: vi.fn(),
    count: vi.fn(),
  },
});

describe('RacesService', () => {
  let prismaMock: ReturnType<typeof createPrismaMock>;
  let service: RacesService;
  const newRace: CreateRaceDto = {
    name: 'Round 4 - Sentul Night',
    trackId: 'trk-4',
    date: '2026-12-05',
    time: '19:30',
    plannedDuration: 75,
  };

  beforeEach(() => {
    prismaMock = createPrismaMock();
    service = new RacesService(prismaMock as unknown as PrismaService);
  });

  it('creates, retrieves, updates, and removes a persisted race', async () => {
    prismaMock.race.findFirst.mockResolvedValue(null);
    prismaMock.race.create.mockResolvedValue(persistedRace);
    const created = await service.create(newRace);

    expect(prismaMock.race.create).toHaveBeenCalledWith({
      data: expect.objectContaining({
        name: newRace.name,
        date: new Date('2026-12-05T00:00:00.000Z'),
        status: 'Scheduled',
      }),
    });
    expect(created.date).toBe(newRace.date);
    expect(created.startTime).toBeNull();

    prismaMock.race.findMany.mockResolvedValue([persistedRace]);
    expect(await service.findAll()).toEqual([created]);

    prismaMock.race.findUnique.mockResolvedValue(persistedRace);
    prismaMock.race.update.mockResolvedValue(updatedRace);
    const updated = await service.update(raceId, { plannedDuration: 90 });
    expect(updated.plannedDuration).toBe(90);

    prismaMock.race.delete.mockResolvedValue(updatedRace);
    const removed = await service.remove(raceId);
    expect(removed.plannedDuration).toBe(90);
  });

  it('rejects duplicate names and unknown race IDs', async () => {
    prismaMock.race.findFirst.mockResolvedValue(persistedRace);
    await expect(
      service.create({
        name: 'round 4 - SENTUL NIGHT',
        trackId: newRace.trackId,
        date: newRace.date,
        time: newRace.time,
        plannedDuration: newRace.plannedDuration,
      }),
    ).rejects.toThrow(ConflictException);

    prismaMock.race.findUnique.mockResolvedValue(persistedRace);
    await expect(
      service.update(raceId, { name: 'ROUND 4 - SENTUL NIGHT' }),
    ).rejects.toThrow(ConflictException);

    await expect(service.findOne('missing-id')).rejects.toThrow(NotFoundException);
    await expect(service.update('missing-id', { name: 'Changed name' })).rejects.toThrow(
      NotFoundException,
    );
    await expect(service.remove('missing-id')).rejects.toThrow(NotFoundException);
  });

  it('returns the total number of races', async () => {
    prismaMock.race.count.mockResolvedValue(3);

    await expect(service.getStats()).resolves.toEqual({ totalRaces: 3 });
  });
});
