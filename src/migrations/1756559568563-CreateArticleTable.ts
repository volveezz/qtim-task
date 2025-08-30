import { MigrationInterface, QueryRunner } from 'typeorm';

export class CreateArticleTable1756559568563 implements MigrationInterface {
    name = 'CreateArticleTable1756559568563';

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(
            `CREATE TABLE "articles" (
                "id" uuid NOT NULL DEFAULT uuid_generate_v4(),
                "title" character varying(255) NOT NULL,
                "description" text NOT NULL,
                "publicationDate" TIMESTAMP WITH TIME ZONE NOT NULL,
                "authorId" uuid NOT NULL,
                "createdAt" TIMESTAMP NOT NULL DEFAULT now(),
                "updatedAt" TIMESTAMP NOT NULL DEFAULT now(),
                CONSTRAINT "PK_0a6e2c450d83e0b6052c2793334" PRIMARY KEY ("id")
            )`
        );

        await queryRunner.query(`CREATE INDEX "IDX_articles_publicationDate" ON "articles" ("publicationDate")`);

        await queryRunner.query(`CREATE INDEX "IDX_articles_authorId" ON "articles" ("authorId")`);

        await queryRunner.query(
            `ALTER TABLE "articles" ADD CONSTRAINT "FK_articles_authorId" 
             FOREIGN KEY ("authorId") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE`
        );
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE "articles" DROP CONSTRAINT "FK_articles_authorId"`);
        await queryRunner.query(`DROP INDEX "IDX_articles_authorId"`);
        await queryRunner.query(`DROP INDEX "IDX_articles_publicationDate"`);
        await queryRunner.query(`DROP TABLE "articles"`);
    }
}
