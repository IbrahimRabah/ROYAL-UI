import { Injectable, inject } from '@angular/core';
import { HttpClient, HttpEvent } from '@angular/common/http';
import { Observable } from 'rxjs';

import { API_ROUTES } from '../../constants/api-routes';
import { AdminGalleryVideo, GalleryVideoSaveRequest, PublicGalleryVideo } from '../../models';

/** «معرضنا»: the public list of photos and videos, and the admin calls that manage it. */
@Injectable({
  providedIn: 'root',
})
export class GalleryApiService {
  private readonly http = inject(HttpClient);

  /** The photos and videos visitors see, in page order. */
  videos(): Observable<PublicGalleryVideo[]> {
    return this.http.get<PublicGalleryVideo[]>(API_ROUTES.gallery.videos());
  }

  // -------------------------------------------------------------------- admin

  adminList(): Observable<AdminGalleryVideo[]> {
    return this.http.get<AdminGalleryVideo[]>(API_ROUTES.admin.galleryVideos.list());
  }

  create(body: GalleryVideoSaveRequest): Observable<AdminGalleryVideo> {
    return this.http.post<AdminGalleryVideo>(API_ROUTES.admin.galleryVideos.list(), body);
  }

  update(id: number, body: GalleryVideoSaveRequest): Observable<AdminGalleryVideo> {
    return this.http.put<AdminGalleryVideo>(API_ROUTES.admin.galleryVideos.one(id), body);
  }

  setActive(id: number, on: boolean): Observable<AdminGalleryVideo> {
    return this.http.post<AdminGalleryVideo>(API_ROUTES.admin.galleryVideos.toggle(id, on), {});
  }

  reorder(ids: number[]): Observable<unknown> {
    return this.http.put(API_ROUTES.admin.galleryVideos.reorder(), { ids });
  }

  delete(id: number): Observable<void> {
    return this.http.delete<void>(API_ROUTES.admin.galleryVideos.one(id));
  }

  /** The video file, with upload progress events: a video can take minutes. */
  uploadVideo(id: number, file: File): Observable<HttpEvent<AdminGalleryVideo>> {
    const formData = new FormData();
    formData.append('file', file, file.name);
    return this.http.post<AdminGalleryVideo>(API_ROUTES.admin.galleryVideos.video(id), formData, {
      reportProgress: true,
      observe: 'events',
    });
  }

  /** A photo: the entry's video and cover picture, if any, are replaced by it. */
  uploadImage(id: number, file: File): Observable<AdminGalleryVideo> {
    const formData = new FormData();
    formData.append('file', file, file.name);
    return this.http.post<AdminGalleryVideo>(API_ROUTES.admin.galleryVideos.image(id), formData);
  }

  uploadPoster(id: number, file: File): Observable<AdminGalleryVideo> {
    const formData = new FormData();
    formData.append('file', file, file.name);
    return this.http.post<AdminGalleryVideo>(API_ROUTES.admin.galleryVideos.poster(id), formData);
  }

  removePoster(id: number): Observable<AdminGalleryVideo> {
    return this.http.delete<AdminGalleryVideo>(API_ROUTES.admin.galleryVideos.poster(id));
  }
}
