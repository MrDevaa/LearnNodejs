import { IsInt, IsOptional, IsString, Max, MaxLength, Min, MinLength } from 'class-validator';

export class CreerAuteurDto {
  @IsString()
  @MinLength(2)
  @MaxLength(100)
  nom: string;

  @IsOptional()
  @IsInt()
  @Min(-3000)
  @Max(new Date().getFullYear())
  anneeNaissance?: number;
}

export interface Auteur extends CreerAuteurDto {
  id: number;
}
