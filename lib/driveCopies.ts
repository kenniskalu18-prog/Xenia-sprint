// Class files that were private on Drive. Each now has a link-shared copy that the app serves instead. Keys keep the id stored in the library.
export const DRIVE_COPIES: Record<string, string> = {
  "1CI1RkCl11DHhIjD8sw-jVDT3m--nmiZl": "1FFczR25idO7MxcpIaNXO_0XUNqSs6LDV",
  "1Bfw9WEgBVRg7rV7BSsA4a-VPERc2DZWb": "1LRagnbHdcAjioIi5vdDtCJYB0wxypUnp",
  "1YYXxBlGo1rD8gYmnwtiBnsLjeZYryJjD": "1LYLy9FqezVFqSPg7tvKsFSVNX44oESkn",
  "1P4XhJRVi2gSt1C8NwhU3xLurBXO1U3dA": "1WnimEcep2HKqmRqcVmD2KvdnojYfObQ4",
  "1z9G6DtEfjXLxNNKcjn3XnYapiYw2R8Tz": "1cou6tgenzuIA1uhCAg1g9-zQSuFGI7rf",
  "1j_FJ7B9rKYqgoIreZmXYgwnGPQkQkzyE": "1vU0Z7fhmOZ85K1lRmtI5zx1nbH2KCCze",
  "1S58lSexJLwIshCn4YpWEWyzRVPkiIcAB": "1xWnXo24kfUhAnhslv2pFC17km2P4_Bl-",
  "1fqGXGsWklsgP4fR6Kagh0omiebarqVwI": "1xDhesp2DLn8E6mifmRR1x1GzqucgCFNi",
  "1izn8qhi1EboOvmqmmVT1Am64T3521szE": "1A_eCTrmAuqlEiNxC0QxB_Mov2VOQpKsN",
  "1YnbBwufnOgcZOJsQkFTanqUkJI1pzFq-": "1YqTPMnbzNrUO0XAmeGwGtIEI_MmIK9m_",
  "1NJ_WIxkFmvFSdpH4RpJrFf6o7rX3qogm": "1pk7raaISOsOJAqJ1pVtfVg_02tKOPB4-",
  "16hd17C2mZqqzF0H88Rjqn_wHoPwSYFSA": "1ENOOUGPLutOsfS6rMAyE4Wfp6H9xFbBZ",
  "1rgsakNGoqGjMsFodOg6dbXHUvSdo6Y-U": "1f-zxYjCkzp3Dpygg-PZ1SJg7wX7C-d4b",
  "17OlrsDeaRTAuwhVpCjWxdz9scHj7eJJo": "1NhcnszzDF9xMoyFa4hjN6j8TCYnLOBbH",
  "1ANJn1fXmcoBWOjvDUgFtTTJ1FqKaxkjA": "1Ja_au1W6iGBa_UQLfkV8HEozXz51PXuO",
  "1z1BS69FvS4DPy1MIFYmD-srtRqf7u5rJ": "1YTCvI9iM5SVegxtWsYA5X-0umVb3aW2P",
  "1xDf66RmFvjLqGTo31n3EM_YvpXQUoTE3": "15nLZlb1vWnjx_08PpokMVpAgPN9AuYDH",
  "1-6bPHGzz1eCbbLMqWIqrBq6uf_sEtOgE": "1h1vDmK1-4C2lDlnLosmgrWoF-q3OjEOy",
  "1h-a0CydF0y4DMXA9wFnM35eh7i9uVz2e": "1GbmnYmqR0_JZImJfABMnw8aIFbnBnkP8",
  "1nUM-odM8u8KrJ9sF0r7ayV9hitb6FcbX": "1G_VvPbR_xKS2VhQLJdSuKs9jbHzu83SO",
  "14HiLtYqX7NzPiInO8SpCd_NqVDANiPox": "1F2dMs0loWsLkR8HlQBXKKvrh2iYH0A8G",
  "1hZdlxmJ1oRyTDYM0HACv-xqSjnn6kCi1": "130cnJG61RL8Dq_EgH5whSoAgd5A3mxdP",
  "1J_qAyyYVC-LHSD99YR2Kqc6K39zksKI6": "1JC2pTRkkNFr7ZqQ7tXn3EEMePQM-rLFR",
  "1gkBpXJWtHZC4pE1S36XZ7lijyWZ4jsa_": "1p_-Yhx5TisGZzxKqjzcfsqYw-3iEFFMA",
  "16W8jLlXcwR2Qk4_VTjd2SmrVb_oq4mT3": "1eTDWMGF5jdlyDuscEsYadlICy8bo0WZ3"
};
export const driveId = (id: string) => DRIVE_COPIES[id] ?? id;
