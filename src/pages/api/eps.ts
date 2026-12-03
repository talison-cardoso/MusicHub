import type { APIRoute } from 'astro';
import { connectDB } from '@/lib/mongodb';
import { Ep } from '@/lib/models/Ep';
import { getFileExtension } from '@/lib/archive';
import { getPublicFileUrl } from '@/lib/r2';

export const GET: APIRoute = async () => {
  try {
    await connectDB();

    const eps = await Ep.find().sort({ releasedAt: -1, createdAt: -1 }).lean();

    const payload = eps.map((ep) => ({
      id: ep._id.toString(),
      title: ep.title,
      description: ep.description ?? '',
      trackCount: ep.trackCount ?? 0,
      coverUrl: ep.coverUrl ?? '',
      releasedAt: ep.releasedAt,
      downloads: ep.downloads ?? 0,
      originalFileName: ep.originalFileName,
      fileSize: ep.fileSize ?? 0,
      fileType: ep.fileType ?? 'application/octet-stream',
      fileKey: ep.fileKey,
      extension: getFileExtension(ep.originalFileName || ep.fileKey),
      fileUrl: getPublicFileUrl(ep.fileKey),
    }));

    return new Response(JSON.stringify(payload), {
      status: 200,
      headers: { 'Content-Type': 'application/json' },
    });
  } catch (error) {
    console.error('Erro ao listar EPs:', error);

    return new Response(
      JSON.stringify({ message: 'Erro ao carregar os EPs' }),
      { status: 500 },
    );
  }
};
