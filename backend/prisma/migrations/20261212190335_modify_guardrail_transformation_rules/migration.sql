/*
  Warnings:

  - You are about to drop the column `policy_id` on the `guardrail_transformation_rules` table. All the data in the column will be lost.
  - A unique constraint covering the columns `[detection_rule_id]` on the table `guardrail_transformation_rules` will be added. If there are existing duplicate values, this will fail.
  - Added the required column `detection_rule_id` to the `guardrail_transformation_rules` table without a default value. This is not possible if the table is not empty.

*/
-- DropForeignKey
ALTER TABLE "guardrail_transformation_rules" DROP CONSTRAINT "fk_transformation_policy";

-- AlterTable
ALTER TABLE "guardrail_transformation_rules" DROP COLUMN "policy_id",
ADD COLUMN     "detection_rule_id" UUID NOT NULL;

-- CreateIndex
CREATE UNIQUE INDEX "guardrail_transformation_rules_detection_rule_id_key" ON "guardrail_transformation_rules"("detection_rule_id");

-- AddForeignKey
ALTER TABLE "guardrail_transformation_rules" ADD CONSTRAINT "fk_transformation_detection" FOREIGN KEY ("detection_rule_id") REFERENCES "guardrail_detection_rules"("id") ON DELETE CASCADE ON UPDATE NO ACTION;
