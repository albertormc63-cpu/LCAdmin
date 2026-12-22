CREATE TABLE "archivos_audio" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"corrido_id" uuid NOT NULL,
	"nombre_archivo" varchar(255) NOT NULL,
	"storage_key" varchar(255) NOT NULL,
	"mime_type" varchar(100) NOT NULL,
	"tamano_archivo" bigint NOT NULL,
	"duracion_segundos" integer,
	"descripcion" text,
	"subido_por" uuid NOT NULL,
	"subido_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "archivos_audio_storage_key_unique" UNIQUE("storage_key")
);
--> statement-breakpoint
CREATE TABLE "c_estados" (
	"id" smallint PRIMARY KEY NOT NULL,
	"status" varchar(50) NOT NULL,
	CONSTRAINT "c_estados_status_unique" UNIQUE("status")
);
--> statement-breakpoint
CREATE TABLE "clientes" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"nombre" varchar(150) NOT NULL,
	"telefono" varchar(20) NOT NULL
);
--> statement-breakpoint
CREATE TABLE "corridos" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"tanda_id" uuid NOT NULL,
	"cliente_id" uuid NOT NULL,
	"numero_c" integer NOT NULL,
	"titulo" varchar(150),
	"estado_id" smallint DEFAULT 1 NOT NULL,
	"is_active" boolean DEFAULT true NOT NULL,
	CONSTRAINT "corridos_tanda_numero_unique" UNIQUE("tanda_id","numero_c"),
	CONSTRAINT "corridos_numero_c_positivo" CHECK ("corridos"."numero_c" > 0)
);
--> statement-breakpoint
CREATE TABLE "informacion_cliente" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"corrido_id" uuid NOT NULL,
	"historia" text NOT NULL,
	"creado_por" uuid NOT NULL,
	"creado_at" timestamp with time zone DEFAULT now() NOT NULL,
	"actualizado_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "informacion_cliente_corrido_id_unique" UNIQUE("corrido_id")
);
--> statement-breakpoint
CREATE TABLE "letras" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"corrido_id" uuid NOT NULL,
	"numero_version" integer NOT NULL,
	"letra" text NOT NULL,
	"cambio_nota" text,
	"creado_por" uuid NOT NULL,
	"creado_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "letras_corrido_version_unique" UNIQUE("corrido_id","numero_version"),
	CONSTRAINT "letras_numero_version_positivo" CHECK ("letras"."numero_version" > 0)
);
--> statement-breakpoint
CREATE TABLE "tandas" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"numero_tanda" integer NOT NULL,
	"fecha_inicio" date NOT NULL,
	"fecha_fin" date NOT NULL,
	CONSTRAINT "tandas_numero_tanda_unique" UNIQUE("numero_tanda"),
	CONSTRAINT "tandas_fechas_validas" CHECK ("tandas"."fecha_fin" >= "tandas"."fecha_inicio"),
	CONSTRAINT "tandas_numero_tanda_positivo" CHECK ("tandas"."numero_tanda" > 0)
);
--> statement-breakpoint
CREATE TABLE "usuarios" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"nombre" varchar(150) NOT NULL,
	"nombre_usuario" varchar(150) NOT NULL,
	"password_hash" varchar(255) NOT NULL,
	"is_active" boolean DEFAULT true NOT NULL,
	CONSTRAINT "usuarios_nombre_usuario_unique" UNIQUE("nombre_usuario")
);
--> statement-breakpoint
ALTER TABLE "archivos_audio" ADD CONSTRAINT "archivos_audio_corrido_id_corridos_id_fk" FOREIGN KEY ("corrido_id") REFERENCES "public"."corridos"("id") ON DELETE restrict ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "archivos_audio" ADD CONSTRAINT "archivos_audio_subido_por_usuarios_id_fk" FOREIGN KEY ("subido_por") REFERENCES "public"."usuarios"("id") ON DELETE restrict ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "corridos" ADD CONSTRAINT "corridos_tanda_id_tandas_id_fk" FOREIGN KEY ("tanda_id") REFERENCES "public"."tandas"("id") ON DELETE restrict ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "corridos" ADD CONSTRAINT "corridos_cliente_id_clientes_id_fk" FOREIGN KEY ("cliente_id") REFERENCES "public"."clientes"("id") ON DELETE restrict ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "corridos" ADD CONSTRAINT "corridos_estado_id_c_estados_id_fk" FOREIGN KEY ("estado_id") REFERENCES "public"."c_estados"("id") ON DELETE restrict ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "informacion_cliente" ADD CONSTRAINT "informacion_cliente_corrido_id_corridos_id_fk" FOREIGN KEY ("corrido_id") REFERENCES "public"."corridos"("id") ON DELETE restrict ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "informacion_cliente" ADD CONSTRAINT "informacion_cliente_creado_por_usuarios_id_fk" FOREIGN KEY ("creado_por") REFERENCES "public"."usuarios"("id") ON DELETE restrict ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "letras" ADD CONSTRAINT "letras_corrido_id_corridos_id_fk" FOREIGN KEY ("corrido_id") REFERENCES "public"."corridos"("id") ON DELETE restrict ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "letras" ADD CONSTRAINT "letras_creado_por_usuarios_id_fk" FOREIGN KEY ("creado_por") REFERENCES "public"."usuarios"("id") ON DELETE restrict ON UPDATE no action;