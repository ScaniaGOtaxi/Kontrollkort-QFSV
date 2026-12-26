// Versioned snapshots for merging selected exports in Google Sheets.
export function googleExport(cards,{exportedAt=new Date().toISOString(),exportId=crypto.randomUUID()}={}){return {format:'qfsv-google',version:1,exportId,exportedAt,reports:cards}}
