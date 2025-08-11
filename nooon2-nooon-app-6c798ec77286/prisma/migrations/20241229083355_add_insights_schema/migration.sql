-- CreateTable
CREATE TABLE "InstaContentInsight" (
    "id" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "value" INTEGER NOT NULL,
    "title" TEXT NOT NULL,
    "description" TEXT NOT NULL,

    CONSTRAINT "InstaContentInsight_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "_InstaContentToInstaContentInsight" (
    "A" TEXT NOT NULL,
    "B" TEXT NOT NULL
);

-- CreateIndex
CREATE UNIQUE INDEX "_InstaContentToInstaContentInsight_AB_unique" ON "_InstaContentToInstaContentInsight"("A", "B");

-- CreateIndex
CREATE INDEX "_InstaContentToInstaContentInsight_B_index" ON "_InstaContentToInstaContentInsight"("B");

-- AddForeignKey
ALTER TABLE "_InstaContentToInstaContentInsight" ADD CONSTRAINT "_InstaContentToInstaContentInsight_A_fkey" FOREIGN KEY ("A") REFERENCES "InstaContent"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "_InstaContentToInstaContentInsight" ADD CONSTRAINT "_InstaContentToInstaContentInsight_B_fkey" FOREIGN KEY ("B") REFERENCES "InstaContentInsight"("id") ON DELETE CASCADE ON UPDATE CASCADE;
