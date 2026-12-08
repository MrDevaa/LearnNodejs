// Lancer : cd 23-nestjs && npm run build && node dist/exemples/03-validation.js
// Tester :
//   curl -X POST http://localhost:3000/commandes -H "Content-Type: application/json" -d "{\"client\":\"ana@ex.com\",\"articles\":[{\"produit\":\"livre\",\"quantite\":2}],\"livraison\":\"express\"}"
//   curl -X POST http://localhost:3000/commandes -H "Content-Type: application/json" -d "{\"client\":\"pas-email\",\"articles\":[],\"pirate\":true}"
//   curl http://localhost:3000/commandes/1
//   curl http://localhost:3000/commandes/abc     -> 400 (ParseIntPipe)
//   curl "http://localhost:3000/commandes?page=2&taille=5"

import 'reflect-metadata';
import { Body, Controller, Get, Module, NotFoundException, Param, ParseIntPipe, Post, Query, ValidationPipe } from '@nestjs/common';
import { NestFactory } from '@nestjs/core';
import { Type } from 'class-transformer';
import {
  ArrayNotEmpty, IsEmail, IsEnum, IsInt, IsOptional, IsString, Max, Min, MinLength, ValidateNested,
} from 'class-validator';

// ============ Les DTO (Data Transfer Objects) : la forme des données attendues ============
// Les décorateurs de class-validator décrivent les règles.

class ArticleDto {
  @IsString()
  @MinLength(2)
  produit: string;

  @IsInt({ message: 'La quantité doit être un entier' })
  @Min(1)
  @Max(99)
  quantite: number;
}

enum Livraison {
  Standard = 'standard',
  Express = 'express',
}

class CreerCommandeDto {
  @IsEmail({}, { message: 'client doit être un email valide' })
  client: string;

  @ArrayNotEmpty({ message: 'Au moins un article' })
  @ValidateNested({ each: true }) // valide chaque objet du tableau
  @Type(() => ArticleDto) // class-transformer : convertit les objets en instances d'ArticleDto
  articles: ArticleDto[];

  @IsOptional()
  @IsEnum(Livraison)
  livraison: Livraison = Livraison.Standard; // valeur par défaut
}

class PaginationDto {
  @IsOptional()
  @Type(() => Number) // la query string contient du texte : "2" -> 2
  @IsInt()
  @Min(1)
  page = 1;

  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Max(50)
  taille = 10;
}

// ============ Contrôleur ============

@Controller('commandes')
class CommandesController {
  private commandes: (CreerCommandeDto & { id: number })[] = [];

  @Post()
  creer(@Body() dto: CreerCommandeDto) {
    // dto est déjà validé ET est une vraie instance de CreerCommandeDto
    const commande = { id: this.commandes.length + 1, ...dto };
    this.commandes.push(commande);
    return commande;
  }

  @Get()
  lister(@Query() { page, taille }: PaginationDto) {
    return { page, taille, elements: this.commandes.slice((page - 1) * taille, page * taille) };
  }

  // ParseIntPipe : convertit ":id" en nombre, ou répond 400
  @Get(':id')
  obtenir(@Param('id', ParseIntPipe) id: number) {
    const c = this.commandes.find((x) => x.id === id);
    if (!c) throw new NotFoundException(`Commande ${id} introuvable`);
    return c;
  }
}

@Module({ controllers: [CommandesController] })
class AppModule {}

const app = await NestFactory.create(AppModule, { logger: ['error', 'warn'] });

// ValidationPipe GLOBAL : valide automatiquement tous les @Body(), @Query(), @Param() typés par un DTO
app.useGlobalPipes(
  new ValidationPipe({
    whitelist: true, // retire les champs qui ne sont pas dans le DTO
    forbidNonWhitelisted: true, // ... ou plutôt : refuse la requête s'il y en a
    transform: true, // transforme le JSON en instance de la classe DTO (+ valeurs par défaut)
  }),
);

await app.listen(3000);
console.log('🚀 http://localhost:3000/commandes');
