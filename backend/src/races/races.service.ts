import { ConflictException, Injectable, NotFoundException } from '@nestjs/common';
import { isUUID } from 'class-validator';
import { Prisma, type Race as PrismaRace } from '@prisma/client';
import { PrismaService } from '../prisma/prisma.service.js';
import { CreateRaceDto } from './dto/create-race.dto.js';
import { UpdateRaceDto } from './dto/update-race.dto.js';
import { Race, type RaceStatus } from './entities/race.entity.js';

@Injectable()
export class RacesService {
  constructor(private readonly prisma: PrismaService) {}

  async create(createRaceDto: CreateRaceDto): Promise<Race> {
    const name = createRaceDto.name.trim();
    await this.ensureNameIsUnique(name);

    const race = await this.prisma.race.create({
      data: {
        name,
        trackId: createRaceDto.trackId,
        date: this.toDatabaseDate(createRaceDto.date),
        time: createRaceDto.time,
        plannedDuration: createRaceDto.plannedDuration,
        status: createRaceDto.status ?? 'Scheduled',
        startTime: this.toNullableDateTime(createRaceDto.startTime),
        endTime: this.toNullableDateTime(createRaceDto.endTime),
        actualDuration: createRaceDto.actualDuration ?? null,
      },
    });
    return this.toRace(race);
  }

  async findAll(): Promise<Race[]> {
    const races = await this.prisma.race.findMany();
    return races.map((race) => this.toRace(race));
  }

  async getStats(): Promise<{ totalRaces: number }> {
    const totalRaces = await this.prisma.race.count();
    return { totalRaces };
  }

  async findOne(id: string): Promise<Race> {
    const race = await this.getRaceOrThrow(id);
    return this.toRace(race);
  }

  async update(id: string, updateRaceDto: UpdateRaceDto): Promise<Race> {
    await this.getRaceOrThrow(id);
    const name = updateRaceDto.name?.trim();

    if (name) {
      await this.ensureNameIsUnique(name, id);
    }

    const data: Prisma.RaceUpdateInput = {};
    if (updateRaceDto.name !== undefined) data.name = name;
    if (updateRaceDto.trackId !== undefined) data.trackId = updateRaceDto.trackId;
    if (updateRaceDto.date !== undefined) {
      data.date = this.toDatabaseDate(updateRaceDto.date);
    }
    if (updateRaceDto.time !== undefined) data.time = updateRaceDto.time;
    if (updateRaceDto.plannedDuration !== undefined) {
      data.plannedDuration = updateRaceDto.plannedDuration;
    }
    if (updateRaceDto.status !== undefined) data.status = updateRaceDto.status;
    if (updateRaceDto.startTime !== undefined) {
      data.startTime = this.toNullableDateTime(updateRaceDto.startTime);
    }
    if (updateRaceDto.endTime !== undefined) {
      data.endTime = this.toNullableDateTime(updateRaceDto.endTime);
    }
    if (updateRaceDto.actualDuration !== undefined) {
      data.actualDuration = updateRaceDto.actualDuration;
    }

    const race = await this.prisma.race.update({ where: { id }, data });
    return this.toRace(race);
  }

  async remove(id: string): Promise<Race> {
    await this.getRaceOrThrow(id);
    const race = await this.prisma.race.delete({ where: { id } });
    return this.toRace(race);
  }

  private async getRaceOrThrow(id: string): Promise<PrismaRace> {
    if (!isUUID(id)) {
      throw new NotFoundException(`Race dengan id "${id}" tidak ditemukan.`);
    }

    const race = await this.prisma.race.findUnique({ where: { id } });
    if (!race) {
      throw new NotFoundException(`Race dengan id "${id}" tidak ditemukan.`);
    }
    return race;
  }

  private async ensureNameIsUnique(name: string, ignoreId?: string): Promise<void> {
    const duplicate = await this.prisma.race.findFirst({
      where: {
        name: { equals: name, mode: 'insensitive' },
        ...(ignoreId ? { id: { not: ignoreId } } : {}),
      },
    });
    if (duplicate) {
      throw new ConflictException(`Nama race "${name}" sudah digunakan.`);
    }
  }

  private toRace(race: PrismaRace): Race {
    if (!this.isRaceStatus(race.status)) {
      throw new Error(`Status race "${race.status}" tidak dikenal.`);
    }

    return Object.assign(new Race(), {
      ...race,
      date: race.date.toISOString().slice(0, 10),
      status: race.status,
      startTime: race.startTime?.toISOString() ?? null,
      endTime: race.endTime?.toISOString() ?? null,
    });
  }

  private isRaceStatus(status: string): status is RaceStatus {
    return ['Scheduled', 'In Progress', 'Finished', 'Cancelled'].includes(status);
  }

  private toDatabaseDate(value: string): Date {
    return new Date(`${value.slice(0, 10)}T00:00:00.000Z`);
  }

  private toNullableDateTime(value?: string | null): Date | null {
    return value ? new Date(value) : null;
  }
}
