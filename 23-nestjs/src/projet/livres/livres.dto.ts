import { Transform, Type } from 'class-transformer';
import { IsBoolean, IsInt, IsOptional, IsString, Matches, Min, MinLength } from 'class-validator';

export class CreerLivreDto {
  @IsString()
  @MinLength(1)
  titre: string;

  @IsInt()
  @Min(1)
  auteurId: number;

  @Matches(/^97[89]\d{10}$/, { message: 'isbn doit contenir 13 chiffres et commencer par 978 ou 979' })
  isbn: string;
}

export class FiltresLivresDto {
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  auteurId?: number;

  @IsOptional()
  // ⚠ Pas @Type(() => Boolean) : Boolean('false') vaut true ! On convertit nous-mêmes.
  @Transform(({ value }) => (value === 'true' ? true : value === 'false' ? false : value))
  @IsBoolean()
  disponible?: boolean;

  @IsOptional()
  @IsString()
  q?: string;
}

export class EmprunterDto {
  @IsString()
  @MinLength(2)
  emprunteur: string;
}

export interface Livre {
  id: number;
  titre: string;
  auteurId: number;
  isbn: string;
  emprunt: { emprunteur: string; le: string; retourPrevu: string } | null;
}
