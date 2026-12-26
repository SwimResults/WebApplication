import { Component, OnInit, inject, ChangeDetectionStrategy } from '@angular/core';
import {AuthService} from "../../../../core/service/auth.service";
import {OAuthService} from "angular-oauth2-oidc";
import {PanelComponent} from '../../../../shared/elements/panel/panel.component';
import {BtnComponent} from '../../../../shared/elements/buttons/btn/btn.component';
import {MatIcon} from '@angular/material/icon';
import {NoContentComponent} from '../../../../shared/elements/no-content/no-content.component';
import {TranslatePipe} from '@ngx-translate/core';
import {User, UserService} from '@swimresults/angular';

@Component({
    selector: 'sr-user-profile-view',
    templateUrl: './user-profile-view.component.html',
    styleUrls: ['./user-profile-view.component.scss'],
    changeDetection: ChangeDetectionStrategy.Eager,
    imports: [PanelComponent, BtnComponent, MatIcon, NoContentComponent, TranslatePipe]
})
export class UserProfileViewComponent implements OnInit {
  private authService = inject(AuthService);
  private oAuthService = inject(OAuthService);
  private userService = inject(UserService);


  kcUser: any;
  user: User = {} as User;
  isAuthed: boolean = false;

  constructor() {
    this.authService.isAuthenticated.subscribe(isAuthed => {
      this.isAuthed = isAuthed;
    })
  }

  ngOnInit() {
    this.kcUser = this.oAuthService.getIdentityClaims();

    this.userService.getUser().subscribe(data => {
      this.user = data
    })
  }

  deleteAccount() {
    window.location.href = "mailto:kontakt@swimresults.de?subject=Antrag zur Löschung des SwimResults Accounts";
  }

  changeData() {
    window.location.href = "mailto:kontakt@swimresults.de?subject=Antrag zur Änderung des SwimResults Accounts";
  }

}
