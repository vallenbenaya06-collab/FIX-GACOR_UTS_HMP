import { NgModule } from '@angular/core';
import { Routes, RouterModule } from '@angular/router';
import { PetaCabangPage } from './peta-cabang.page';

const routes: Routes = [
  {
    path: '',
    component: PetaCabangPage,
  },
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule],
})
export class PetaCabangPageRoutingModule {}
